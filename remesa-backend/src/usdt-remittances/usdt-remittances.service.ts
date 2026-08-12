import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ethers } from 'ethers';
import { MULTI_ASSET_ROUTER_ABI } from './abi/multi-asset-router.abi';

export interface UsdtRemittanceRecord {
  id: number;
  sender: string;
  receiver: string;
  amount: string; // USDT en formato humano
  assetUsdPrice: number; // normalmente ~1.00, pero se lee real de FTSO igual
  priceTimestamp: number;
  sentAt: number;
  txHash: string;
}

@Injectable()
export class UsdtRemittancesService implements OnModuleInit {
  private readonly logger = new Logger(UsdtRemittancesService.name);

  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;
  private readonly decimals: number;

  private readonly remittanceCache = new Map<number, UsdtRemittanceRecord>();

  constructor(
    private readonly config: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    const rpcUrl = this.config.getOrThrow<string>('COSTON2_RPC_URL');
    const contractAddress = this.config.getOrThrow<string>('REMITTANCE_USDT_ADDRESS');
    this.decimals = Number(this.config.get<string>('USDT_DECIMALS', '6'));

    this.provider = new ethers.JsonRpcProvider(rpcUrl, { chainId: 114, name: 'coston2' });
    this.contract = new ethers.Contract(contractAddress, MULTI_ASSET_ROUTER_ABI, this.provider);
  }

  async onModuleInit() {
    this.subscribeToEvents();

    // Igual que BlockchainService y PoolsService: el backfill corre en segundo
    // plano para que el servidor pueda escuchar en el puerto de inmediato.
    this.backfill().catch((err) => {
      this.logger.error('Backfill de remesas USDT falló', err);
    });
  }

  private async backfill() {
    const CHUNK_SIZE = 28;
    const startBlock = Number(this.config.get<string>('REMITTANCE_USDT_DEPLOY_BLOCK', '0'));

    try {
      const latestBlock = await this.provider.getBlockNumber();
      const filter = this.contract.filters.RemittanceSent();
      let found = 0;

      for (let from = startBlock; from <= latestBlock; from += CHUNK_SIZE) {
        const to = Math.min(from + CHUNK_SIZE - 1, latestBlock);
        const events = await this.contract.queryFilter(filter, from, to);

        for (const event of events) {
          if (!('args' in event) || !event.args) continue;
          this.cacheEvent(event.args, event.transactionHash);
          found++;
        }
      }

      this.logger.log(`Backfill de remesas USDT completo: ${found} remesas (bloques ${startBlock} a ${latestBlock}).`);
    } catch (error) {
      this.logger.error('Error haciendo backfill de remesas USDT', error as Error);
    }
  }

  private subscribeToEvents() {
    this.contract.on('RemittanceSent', (...eventArgs) => {
      const event = eventArgs[eventArgs.length - 1] as ethers.EventLog;
      const record = this.cacheEvent(event.args, event.transactionHash);
      this.logger.log(`Nueva remesa USDT detectada: id=${record.id}`);
      this.eventEmitter.emit('usdt-remittance.sent', record);
    });

    this.logger.log('Suscrito a eventos RemittanceSent (USDT) en vivo.');
  }

  private cacheEvent(args: ethers.Result, txHash: string): UsdtRemittanceRecord {
    const [remittanceId, sender, receiver, amount, assetUsdPrice, priceDecimals, priceTimestamp] = args;

    const record: UsdtRemittanceRecord = {
      id: Number(remittanceId),
      sender,
      receiver,
      amount: ethers.formatUnits(amount, this.decimals),
      assetUsdPrice: Number(assetUsdPrice) / 10 ** Number(priceDecimals),
      priceTimestamp: Number(priceTimestamp),
      sentAt: Math.floor(Date.now() / 1000),
      txHash,
    };

    this.remittanceCache.set(record.id, record);
    return record;
  }

  getAllRemittances(): UsdtRemittanceRecord[] {
    return Array.from(this.remittanceCache.values()).sort((a, b) => b.id - a.id);
  }

  getSentBy(address: string): UsdtRemittanceRecord[] {
    const normalized = address.toLowerCase();
    return this.getAllRemittances().filter((r) => r.sender.toLowerCase() === normalized);
  }

  getReceivedBy(address: string): UsdtRemittanceRecord[] {
    const normalized = address.toLowerCase();
    return this.getAllRemittances().filter((r) => r.receiver.toLowerCase() === normalized);
  }
}