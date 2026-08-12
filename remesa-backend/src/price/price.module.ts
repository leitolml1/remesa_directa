import { Module } from '@nestjs/common';
import { PriceService } from './price.service';
import { PriceController } from './price.controller';
import { BlockchainModule } from 'src/blockchain/blockchain.module';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';

@Module({
  controllers: [PriceController],
  imports:[HttpModule,BlockchainModule,ConfigModule],
  providers: [PriceService],
  exports:[PriceService]
})
export class PriceModule {}
