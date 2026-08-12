import { Module } from '@nestjs/common';
import { RemittancesController } from './remittances.controller';
import { BlockchainModule } from 'src/blockchain/blockchain.module';

@Module({
  controllers: [RemittancesController],
  imports:[BlockchainModule]
})
export class RemittancesModule {}
