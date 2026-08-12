import { Body, Controller, Post } from '@nestjs/common';
import { NotificationsService } from './notifications.service';

interface RegisterPhoneDto {
  address: string;
  phone: string; // formato E.164, ej: +5493874001122
}

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  /** POST /notifications/register-phone -> asocia una wallet con un numero de WhatsApp */
  @Post('register-phone')
  registerPhone(@Body() dto: RegisterPhoneDto) {
    return this.notifications.registerPhone(dto.address, dto.phone);
  }
}