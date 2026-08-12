import { Controller, Get, Param } from '@nestjs/common';
import { BlockchainService } from '../blockchain/blockchain.service';

@Controller('remittances')
export class RemittancesController {
  constructor(private readonly blockchain: BlockchainService) {}

  /** GET /remittances -> todas las remesas conocidas (para un dashboard/admin) */
  @Get()
  getAll() {
    return this.blockchain.getAllRemittances();
  }

  /** GET /remittances/sent/:address -> remesas enviadas por una wallet */
  @Get('sent/:address')
  getSentBy(@Param('address') address: string) {
    return this.blockchain.getRemittancesSentBy(address);
  }

  /** GET /remittances/received/:address -> remesas recibidas por una wallet */
  @Get('received/:address')
  getReceivedBy(@Param('address') address: string) {
    return this.blockchain.getRemittancesReceivedBy(address);
  }
}