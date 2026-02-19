import { NestFactory } from '@nestjs/core';
import { DispatchModule } from '../dispatch/dispatch.module';
import { DataSource } from 'typeorm';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(DispatchModule);

  const dataSource = app.get(DataSource);
  if (!dataSource.isInitialized) {
    await dataSource.initialize();
  }

  console.log('Dispatch cron worker running...');
}

bootstrap();
