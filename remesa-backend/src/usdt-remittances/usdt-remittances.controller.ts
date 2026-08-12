import { Controller, Get, Param } from '@nestjs/common';
import { UsdtRemittancesService } from './usdt-remittances.service';

@Controller('remittances-usdt')
export class UsdtRemittancesController {
  constructor(private readonly service: UsdtRemittancesService) {}

  @Get()
  getAll() {
    return this.service.getAllRemittances();
  }

  @Get('sent/:address')
  getSentBy(@Param('address') address: string) {
    return this.service.getSentBy(address);
  }

  @Get('received/:address')
  getReceivedBy(@Param('address') address: string) {
    return this.service.getReceivedBy(address);
  }
}