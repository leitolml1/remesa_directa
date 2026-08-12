import { PartialType } from '@nestjs/mapped-types';
import { CreateUsdtRemittanceDto } from './create-usdt-remittance.dto';

export class UpdateUsdtRemittanceDto extends PartialType(CreateUsdtRemittanceDto) {}
