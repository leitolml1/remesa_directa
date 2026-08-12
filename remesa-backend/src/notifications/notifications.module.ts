import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PriceModule } from '../price/price.module';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { BlockchainModule } from 'src/blockchain/blockchain.module';

@Module({
  imports: [ConfigModule, PriceModule,BlockchainModule],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}