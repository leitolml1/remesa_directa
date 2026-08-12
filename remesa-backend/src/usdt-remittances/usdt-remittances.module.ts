import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { UsdtRemittancesController } from './usdt-remittances.controller';
import { UsdtRemittancesService } from './usdt-remittances.service';

@Module({
  imports: [ConfigModule, EventEmitterModule],
  controllers: [UsdtRemittancesController],
  providers: [UsdtRemittancesService],
  exports: [UsdtRemittancesService],
})
export class UsdtRemittancesModule {}