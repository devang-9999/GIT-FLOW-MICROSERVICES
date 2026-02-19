import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ConsumerService } from '../messaging/consumer.service';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const dataSource = app.get(DataSource);

  if (!dataSource.isInitialized) {
    await dataSource.initialize();
  }

  console.log('Database connected');

  const consumer = app.get(ConsumerService);

  await consumer.consume();

  console.log('Consumer worker running...');
}

bootstrap();
