import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BlockchainModule } from './blockchain/blockchain.module';
import { RemittancesModule } from './remittances/remittances.module';
import { PriceModule } from './price/price.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PoolsModule } from './pools/pools.module';
import { UsdtRemittancesModule } from './usdt-remittances/usdt-remittances.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EventEmitterModule.forRoot(),   // <-- FALTA ESTO
    BlockchainModule,
    RemittancesModule,
    PriceModule,
    NotificationsModule,
    PoolsModule,
    UsdtRemittancesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}