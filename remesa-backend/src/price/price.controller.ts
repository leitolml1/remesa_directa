import { Controller, Get, Query } from '@nestjs/common';
import { PriceService } from './price.service';

@Controller('price')
export class PriceController {
  constructor(private readonly priceService: PriceService) {}

  /** GET /price/xrp-ars -> cotizacion combinada XRP/USD (FTSO) + USD/ARS (dolarapi) */
  @Get('xrp-ars')
  async getXrpArs() {
    return this.priceService.getXrpArsQuote();
  }

  /** GET /price/usd-ars -> solo la cotizacion del dolar, por si el front la necesita sola */
  @Get('usd-ars')
  async getUsdArs() {
    return this.priceService.getUsdArsRate();
  }

  /** GET /price/savings?amount=100 -> compara cuanto llega vs banco/MTO tradicional para ese monto en FXRP */
  @Get('savings')
  async getSavings(@Query('amount') amount: string) {
    const parsed = Number(amount);
    const fxrpAmount = Number.isFinite(parsed) && parsed > 0 ? parsed : 100;
    return this.priceService.getSavingsComparison(fxrpAmount);
  }
}