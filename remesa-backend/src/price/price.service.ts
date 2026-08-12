import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { BlockchainService } from '../blockchain/blockchain.service';

export interface DolarApiResponse {
  moneda: string;
  casa: string;
  nombre: string;
  compra: number;
  venta: number;
  fechaActualizacion: string;
}

export interface XrpArsQuote {
  xrpUsd: number;
  usdArs: number; // precio de venta del dolar usado
  xrpArs: number;
  dolarTipo: string;
  fetchedAt: string;
}

/** Comisiones promedio reales, segun World Bank Remittance Prices Worldwide (Issue 54, Sept 2025).
 *  Fuente: https://remittanceprices.worldbank.org/  */
const REMITTANCE_FEE_BENCHMARKS = {
  bankAverage: 0.1499, // bancos: el tipo de proveedor mas caro, promedio 14.99%
  globalAverage: 0.0636, // promedio global de todos los proveedores, 6.36%
  digitalOnlyAverage: 0.0459, // proveedores 100% digitales, 4.59%
  remesaDirectaFeePct: 0, // Remesa Directa: sin comision propia (solo gas de red, centavos)
} as const;

export interface SavingsComparison {
  montoArs: number;
  bancoTradicional: { comisionPct: number; comisionArs: number; recibeArs: number };
  mtoDigital: { comisionPct: number; comisionArs: number; recibeArs: number };
  remesaDirecta: { comisionPct: number; comisionArs: number; recibeArs: number };
  ahorroVsBancoArs: number;
  ahorroVsBancoPct: number;
  fuente: string;
}

@Injectable()
export class PriceService {
  private readonly logger = new Logger(PriceService.name);
  private readonly dolarTipo: string;

  constructor(
    private readonly blockchain: BlockchainService,
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {
    this.dolarTipo = this.config.get<string>('DOLAR_TIPO', 'oficial');
  }

  /** Cotizacion USD/ARS actual desde dolarapi.com (API publica y gratuita, sin key). */
  async getUsdArsRate(): Promise<DolarApiResponse> {
    const url = `https://dolarapi.com/v1/dolares/${this.dolarTipo}`;
    try {
      const response = await firstValueFrom(this.http.get<DolarApiResponse>(url));
      return response.data;
    } catch (error) {
      this.logger.error(`Error consultando dolarapi.com (${url})`, error as Error);
      throw new Error('No se pudo obtener la cotizacion USD/ARS en este momento.');
    }
  }

  /** Combina el feed FTSO (XRP/USD) con la cotizacion de dolarapi.com para dar XRP -> ARS. */
  async getXrpArsQuote(): Promise<XrpArsQuote> {
    const [xrpUsd, dolar] = await Promise.all([
      this.blockchain.getLiveXrpUsdPrice(),
      this.getUsdArsRate(),
    ]);

    return {
      xrpUsd: xrpUsd.price,
      usdArs: dolar.venta,
      xrpArs: xrpUsd.price * dolar.venta,
      dolarTipo: this.dolarTipo,
      fetchedAt: new Date().toISOString(),
    };
  }

  /** Compara cuanto llega realmente al receptor via banco/MTO digital tradicional vs Remesa Directa,
   *  para un monto dado en FXRP. Usa comisiones promedio reales (World Bank RPW, Sept 2025). */
  async getSavingsComparison(fxrpAmount: number): Promise<SavingsComparison> {
    const quote = await this.getXrpArsQuote();
    const montoArs = fxrpAmount * quote.xrpArs;

    const build = (feePct: number) => {
      const comisionArs = montoArs * feePct;
      return {
        comisionPct: feePct * 100,
        comisionArs: Math.round(comisionArs),
        recibeArs: Math.round(montoArs - comisionArs),
      };
    };

    const bancoTradicional = build(REMITTANCE_FEE_BENCHMARKS.bankAverage);
    const mtoDigital = build(REMITTANCE_FEE_BENCHMARKS.digitalOnlyAverage);
    const remesaDirecta = build(REMITTANCE_FEE_BENCHMARKS.remesaDirectaFeePct);

    return {
      montoArs: Math.round(montoArs),
      bancoTradicional,
      mtoDigital,
      remesaDirecta,
      ahorroVsBancoArs: bancoTradicional.comisionArs - remesaDirecta.comisionArs,
      ahorroVsBancoPct: REMITTANCE_FEE_BENCHMARKS.bankAverage * 100,
      fuente: 'World Bank Remittance Prices Worldwide, Issue 54 (Sept 2025) - remittanceprices.worldbank.org',
    };
  }
}