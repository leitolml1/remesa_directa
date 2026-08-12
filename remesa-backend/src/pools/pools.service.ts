import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ethers } from 'ethers';
import { REMITTANCE_POOL_ABI } from './abi/remittance-pool.abi';

export interface PoolRecord {
  id: number;
  creator: string;
  receiver: string;
  goal: string; // FXRP en formato humano (6 decimales)
  totalContributed: string; // FXRP en formato humano, se actualiza con cada contribucion
  description: string;
  active: boolean;
  createdAt: number;
  progressPct: number; // totalContributed / goal * 100, tope visual en 100
}

export interface ContributionRecord {
  poolId: number;
  contributor: string;
  amount: string;
  totalContributedAfter: string;
  txHash: string;
  timestamp: number;
}

@Injectable()
export class PoolsService implements OnModuleInit {
  private readonly logger = new Logger(PoolsService.name);

  private provider: ethers.JsonRpcProvider;
  private contract: ethers.Contract;

  private readonly poolCache = new Map<number, PoolRecord>();
  private readonly contributionsCache = new Map<number, ContributionRecord[]>();

  constructor(
    private readonly config: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    const rpcUrl = this.config.getOrThrow<string>('COSTON2_RPC_URL');
    const contractAddress = this.config.getOrThrow<string>('REMITTANCE_POOL_ADDRESS');

    this.provider = new ethers.JsonRpcProvider(rpcUrl, { chainId: 114, name: 'coston2' });
    this.contract = new ethers.Contract(contractAddress, REMITTANCE_POOL_ABI, this.provider);
  }

  async onModuleInit() {
    this.subscribeToEvents();

    // Ejecutar en segundo plano — NO bloquea el arranque del servidor
    this.backfill().catch((err) => {
      this.logger.error('Backfill de pools falló', err);
    });
  }

  private async backfill() {
    const CHUNK_SIZE = 2000; // Coston2 soporta rangos grandes para getLogs
    const DELAY_MS = 100; // pausa entre chunks para no saturar el RPC publico
    const SMALL_CHUNK = 25; // fallback si el chunk grande falla
    const startBlock = Number(this.config.get<string>('REMITTANCE_POOL_DEPLOY_BLOCK', '0'));

    try {
      const latestBlock = await this.provider.getBlockNumber();
      const totalBlocks = latestBlock - startBlock;
      const totalChunks = Math.ceil(totalBlocks / CHUNK_SIZE);
      const contractAddress = await this.contract.getAddress();

      const createdTopic = this.contract.interface.getEvent('PoolCreated')!.topicHash;
      const contributedTopic = this.contract.interface.getEvent('ContributionMade')!.topicHash;

      let poolsFound = 0;
      let contributionsFound = 0;
      let chunksProcessed = 0;

      this.logger.log(`Backfill de pools iniciado: escaneando bloques ${startBlock} a ${latestBlock} (${totalBlocks} bloques, ${totalChunks} chunks)`);

      for (let from = startBlock; from <= latestBlock; from += CHUNK_SIZE) {
        const to = Math.min(from + CHUNK_SIZE - 1, latestBlock);

        try {
          const logs = await this.provider.getLogs({
            address: contractAddress,
            topics: [[createdTopic, contributedTopic]],
            fromBlock: from,
            toBlock: to,
          });

          for (const log of logs) {
            const parsed = this.contract.interface.parseLog(log);
            if (!parsed) continue;

            if (parsed.name === 'PoolCreated') {
              this.cachePoolCreated(parsed.args);
              poolsFound++;
            } else if (parsed.name === 'ContributionMade') {
              this.cacheContribution(parsed.args, log.transactionHash);
              contributionsFound++;
            }
          }
        } catch (chunkError) {
          // Si el chunk es muy grande, reintentar con chunks mas chicos
          this.logger.warn(`Chunk ${from}-${to} falló, reintentando con chunks de ${SMALL_CHUNK}...`);
          for (let smallFrom = from; smallFrom <= to; smallFrom += SMALL_CHUNK) {
            const smallTo = Math.min(smallFrom + SMALL_CHUNK - 1, to);
            const logs = await this.provider.getLogs({
              address: contractAddress,
              topics: [[createdTopic, contributedTopic]],
              fromBlock: smallFrom,
              toBlock: smallTo,
            });

            for (const log of logs) {
              const parsed = this.contract.interface.parseLog(log);
              if (!parsed) continue;

              if (parsed.name === 'PoolCreated') {
                this.cachePoolCreated(parsed.args);
                poolsFound++;
              } else if (parsed.name === 'ContributionMade') {
                this.cacheContribution(parsed.args, log.transactionHash);
                contributionsFound++;
              }
            }
            await this.delay(DELAY_MS);
          }
        }

        chunksProcessed++;
        if (chunksProcessed % 50 === 0 || chunksProcessed === totalChunks) {
          const pct = ((chunksProcessed / totalChunks) * 100).toFixed(1);
          this.logger.log(`Backfill pools progreso: ${pct}% (${poolsFound} pools, ${contributionsFound} contribuciones)`);
        }

        await this.delay(DELAY_MS);
      }

      this.logger.log(
        `Backfill de pools completo: ${poolsFound} pools, ${contributionsFound} contribuciones (bloques ${startBlock} a ${latestBlock}).`,
      );
    } catch (error) {
      this.logger.error('Error haciendo backfill de pools', error as Error);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private subscribeToEvents() {
    this.contract.on('PoolCreated', (...eventArgs) => {
      const event = eventArgs[eventArgs.length - 1] as ethers.EventLog;
      const pool = this.cachePoolCreated(event.args);
      this.logger.log(`Nuevo pool creado: id=${pool.id}`);
      this.eventEmitter.emit('pool.created', pool);
    });

    this.contract.on('ContributionMade', (...eventArgs) => {
      const event = eventArgs[eventArgs.length - 1] as ethers.EventLog;
      const contribution = this.cacheContribution(event.args, event.transactionHash);
      this.logger.log(`Nueva contribucion: pool=${contribution.poolId}, monto=${contribution.amount}`);
      this.eventEmitter.emit('pool.contribution', contribution);
    });

    this.logger.log('Suscrito a eventos de pools (PoolCreated, ContributionMade) en vivo.');
  }

  private cachePoolCreated(args: ethers.Result): PoolRecord {
    const [poolId, creator, receiver, goal, description, createdAt] = args;

    const record: PoolRecord = {
      id: Number(poolId),
      creator,
      receiver,
      goal: ethers.formatUnits(goal, 6),
      totalContributed: '0',
      description,
      active: true,
      createdAt: Number(createdAt),
      progressPct: 0,
    };

    this.poolCache.set(record.id, record);
    this.contributionsCache.set(record.id, []);
    return record;
  }

  private cacheContribution(args: ethers.Result, txHash: string): ContributionRecord {
    const [poolId, contributor, amount, totalContributed] = args;
    const id = Number(poolId);

    const contribution: ContributionRecord = {
      poolId: id,
      contributor,
      amount: ethers.formatUnits(amount, 6),
      totalContributedAfter: ethers.formatUnits(totalContributed, 6),
      txHash,
      timestamp: Math.floor(Date.now() / 1000),
    };

    const list = this.contributionsCache.get(id) ?? [];
    list.push(contribution);
    this.contributionsCache.set(id, list);

    const pool = this.poolCache.get(id);
    if (pool) {
      pool.totalContributed = contribution.totalContributedAfter;
      const goalNum = Number(pool.goal);
      pool.progressPct = goalNum > 0 ? Math.min(100, (Number(pool.totalContributed) / goalNum) * 100) : 0;
    }

    return contribution;
  }

  getAllPools(): PoolRecord[] {
    return Array.from(this.poolCache.values()).sort((a, b) => b.id - a.id);
  }

  getPool(id: number): PoolRecord | undefined {
    return this.poolCache.get(id);
  }

  getContributions(poolId: number): ContributionRecord[] {
    return this.contributionsCache.get(poolId) ?? [];
  }

  getPoolsCreatedBy(address: string): PoolRecord[] {
    const normalized = address.toLowerCase();
    return this.getAllPools().filter((p) => p.creator.toLowerCase() === normalized);
  }
}