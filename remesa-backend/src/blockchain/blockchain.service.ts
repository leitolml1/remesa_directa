import { Injectable, Inject, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ethers } from 'ethers';
import { REMITTANCE_ROUTER_ABI } from './abi/remittance-router.abi';

export interface RemittanceRecord {
  id: number;
  sender: string;
  receiver: string;
  amount: string; // FXRP en formato humano (ya dividido por 6 decimales)
  amountRaw: string; // valor crudo en wei, por si el front lo necesita
  xrpUsdPrice: number; // precio ya normalizado (dividido por 10**decimals)
  priceTimestamp: number;
  sentAt: number;
  txHash: string;
}

@Injectable()
export class BlockchainService implements OnModuleInit {
  private readonly logger = new Logger(BlockchainService.name);

  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;

  /** Cache en memoria de remesas, indexadas por id. Se llena con backfill + eventos en vivo. */
  private readonly remittanceCache = new Map<number, RemittanceRecord>();

  constructor(
    private readonly config: ConfigService,
    @Inject(EventEmitter2) private readonly eventEmitter: EventEmitter2,
  ) {
    const rpcUrl = this.config.getOrThrow<string>('COSTON2_RPC_URL');
    const contractAddress = this.config.getOrThrow<string>('REMITTANCE_ROUTER_ADDRESS');

    this.provider = new ethers.JsonRpcProvider(rpcUrl, {
      chainId: 114,
      name: 'coston2',
    });

    this.contract = new ethers.Contract(contractAddress, REMITTANCE_ROUTER_ABI, this.provider);
  }

  async onModuleInit() {
    this.subscribeToEvents();

    // Ejecutar en segundo plano
    this.backfillPastRemittances().catch((err) => {
      this.logger.error('Backfill falló', err);
    });
  }

  /** Trae las remesas ya emitidas antes de que el backend arrancara, para no perder historial.
   *  El RPC publico de Coston2 limita eth_getLogs a rangos de bloques por consulta,
   *  asi que se pagina en chunks desde el bloque de deploy (o 0 si no se especifico).
   *  Corre en background — el servidor HTTP ya está escuchando mientras esto trabaja. */
  private async backfillPastRemittances() {
    const CHUNK_SIZE = 2000; // Coston2 soporta rangos grandes para getLogs
    const DELAY_MS = 100; // pausa entre chunks para no saturar el RPC publico
    const startBlock = Number(this.config.get<string>('REMITTANCE_ROUTER_DEPLOY_BLOCK', '0'));

    try {
      const latestBlock = await this.provider.getBlockNumber();
      const totalBlocks = latestBlock - startBlock;
      const filter = this.contract.filters.RemittanceSent();
      let totalFound = 0;
      let chunksProcessed = 0;
      const totalChunks = Math.ceil(totalBlocks / CHUNK_SIZE);

      this.logger.log(`Backfill iniciado: escaneando bloques ${startBlock} a ${latestBlock} (${totalBlocks} bloques, ${totalChunks} chunks)`);

      for (let from = startBlock; from <= latestBlock; from += CHUNK_SIZE) {
        const to = Math.min(from + CHUNK_SIZE - 1, latestBlock);

        try {
          const events = await this.contract.queryFilter(filter, from, to);

          for (const event of events) {
            if (!('args' in event) || !event.args) continue;
            this.cacheEvent(event.args, event.transactionHash);
            totalFound++;
          }
        } catch (chunkError) {
          // Si el chunk es muy grande, reintentar con chunks mas chicos
          this.logger.warn(`Chunk ${from}-${to} falló, reintentando con chunks de 25...`);
          for (let smallFrom = from; smallFrom <= to; smallFrom += 25) {
            const smallTo = Math.min(smallFrom + 24, to);
            const events = await this.contract.queryFilter(filter, smallFrom, smallTo);
            for (const event of events) {
              if (!('args' in event) || !event.args) continue;
              this.cacheEvent(event.args, event.transactionHash);
              totalFound++;
            }
            await this.delay(DELAY_MS);
          }
        }

        chunksProcessed++;
        if (chunksProcessed % 50 === 0 || chunksProcessed === totalChunks) {
          const pct = ((chunksProcessed / totalChunks) * 100).toFixed(1);
          this.logger.log(`Backfill progreso: ${pct}% (${totalFound} remesas encontradas)`);
        }

        await this.delay(DELAY_MS);
      }

      this.logger.log(`Backfill completo: ${totalFound} remesas cargadas (bloques ${startBlock} a ${latestBlock}).`);
    } catch (error) {
      this.logger.error('Error haciendo backfill de remesas pasadas', error as Error);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /** Se suscribe a nuevos eventos RemittanceSent en tiempo real via polling del provider. */
  private subscribeToEvents() {
    this.contract.on('RemittanceSent', (...eventArgs) => {
      const event = eventArgs[eventArgs.length - 1] as ethers.EventLog;
      const record = this.cacheEvent(event.args, event.transactionHash);
      this.logger.log(`Nueva remesa detectada: id=${event.args?.[0]?.toString()}`);
      this.eventEmitter.emit('remittance.sent', record);
    });

    this.logger.log('Suscrito a eventos RemittanceSent en vivo.');
  }

  private cacheEvent(args: ethers.Result, txHash: string): RemittanceRecord {
    const [remittanceId, sender, receiver, amount, xrpUsdPrice, priceDecimals, priceTimestamp] = args;

    const record: RemittanceRecord = {
      id: Number(remittanceId),
      sender,
      receiver,
      amount: ethers.formatUnits(amount, 6), // FXRP usa 6 decimales, no 18
      amountRaw: amount.toString(),
      xrpUsdPrice: this.normalizePrice(xrpUsdPrice, priceDecimals),
      priceTimestamp: Number(priceTimestamp),
      sentAt: Math.floor(Date.now() / 1000),
      txHash,
    };

    this.remittanceCache.set(record.id, record);
    return record;
  }

  private normalizePrice(rawPrice: bigint, decimals: bigint | number): number {
    return Number(rawPrice) / 10 ** Number(decimals);
  }

  /** Todas las remesas cacheadas, mas nuevas primero. */
  getAllRemittances(): RemittanceRecord[] {
    return Array.from(this.remittanceCache.values()).sort((a, b) => b.id - a.id);
  }

  getRemittancesSentBy(address: string): RemittanceRecord[] {
    const normalized = address.toLowerCase();
    return this.getAllRemittances().filter((r) => r.sender.toLowerCase() === normalized);
  }

  getRemittancesReceivedBy(address: string): RemittanceRecord[] {
    const normalized = address.toLowerCase();
    return this.getAllRemittances().filter((r) => r.receiver.toLowerCase() === normalized);
  }

  /** Lee el precio XRP/USD en vivo directo de FTSOv2 (via el contrato), sin pasar por la cache. */
  async getLiveXrpUsdPrice(): Promise<{ price: number; timestamp: number }> {
    const [rawPrice, decimals, timestamp] = await this.contract.getLatestXrpUsdPrice.staticCall();
    return {
      price: this.normalizePrice(rawPrice, decimals),
      timestamp: Number(timestamp),
    };
  }

  getContractAddress(): string {
    return this.contract.target as string;
  }
}