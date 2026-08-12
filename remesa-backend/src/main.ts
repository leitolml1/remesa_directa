import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');

  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: true });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`Servidor escuchando en ${await app.getUrl()}`);
  logger.log('El backfill de bloques corre en segundo plano — los endpoints ya responden.');
}

bootstrap().catch(console.error);