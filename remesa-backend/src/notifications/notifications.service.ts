import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OnEvent } from '@nestjs/event-emitter';
import { Twilio } from 'twilio';
import { PriceService } from '../price/price.service';
import type { RemittanceRecord } from '../blockchain/blockchain.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly client: Twilio | null;
  private readonly whatsappFrom: string;

  /** Registro en memoria: address (lowercase) -> numero de telefono en formato E.164 (+549...) */
  private readonly phoneRegistry = new Map<string, string>();

  constructor(
    private readonly config: ConfigService,
    private readonly priceService: PriceService,
  ) {
    const accountSid = this.config.get<string>('TWILIO_ACCOUNT_SID');
    const authToken = this.config.get<string>('TWILIO_AUTH_TOKEN');
    this.whatsappFrom = this.config.get<string>('TWILIO_WHATSAPP_FROM', 'whatsapp:+14155238886');

    if (accountSid && authToken) {
      this.client = new Twilio(accountSid, authToken);
    } else {
      this.client = null;
      this.logger.warn(
        'TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN no configurados. Las notificaciones de WhatsApp quedan deshabilitadas.',
      );
    }
  }

  /** Asocia una wallet con un numero de telefono para recibir notificaciones. */
  registerPhone(address: string, phone: string): { address: string; phone: string } {
    const normalizedAddress = address.toLowerCase();
    const normalizedPhone = phone.startsWith('whatsapp:') ? phone : `whatsapp:${phone}`;
    this.phoneRegistry.set(normalizedAddress, normalizedPhone);
    this.logger.log(`Telefono registrado para ${normalizedAddress}`);
    return { address: normalizedAddress, phone: normalizedPhone };
  }

  getRegisteredPhone(address: string): string | undefined {
    return this.phoneRegistry.get(address.toLowerCase());
  }

  /** Escucha el evento emitido por BlockchainService cuando detecta una remesa EN VIVO (no en el backfill). */
  @OnEvent('remittance.sent')
  async handleRemittanceSent(record: RemittanceRecord) {
    const phone = this.getRegisteredPhone(record.receiver);
    if (!phone) return; // el receptor no registro telefono, no hay a quien avisar

    try {
      const quote = await this.priceService.getXrpArsQuote();
      const arsEquivalente = Number(record.amount) * quote.xrpArs;

      await this.sendWhatsApp(
        phone,
        `Te llegaron ${record.amount} FXRP (≈ $${arsEquivalente.toLocaleString('es-AR', { maximumFractionDigits: 0 })} ARS) a tu wallet de Remesa Directa. Tx: ${record.txHash.slice(0, 10)}...`,
      );
    } catch (error) {
      this.logger.error('Error enviando notificacion de WhatsApp', error as Error);
    }
  }

  private async sendWhatsApp(to: string, body: string): Promise<void> {
    if (!this.client) {
      this.logger.warn(`Twilio no configurado. Mensaje que se hubiera enviado a ${to}: ${body}`);
      return;
    }

    await this.client.messages.create({
      from: this.whatsappFrom,
      to,
      body,
    });

    this.logger.log(`WhatsApp enviado a ${to}`);
  }
}