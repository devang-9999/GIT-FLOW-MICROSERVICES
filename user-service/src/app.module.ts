import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppService } from './app.service';
import { Outbox } from './outbox/outbox.entity';
import { AppController } from './app.controller';
import { MessagingModule } from './messaging/messaging.module';
import { OutboxService } from './services/outbox.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<number>('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASS'),
        database: config.get<string>('DB_NAME'),
        synchronize: false,
        logging: true,
        entities: [Outbox],
        autoLoadEntities: true,
      }),
    }),
    MessagingModule,
  ],
  controllers: [AppController],
  providers: [AppService, OutboxService],
})
export class AppModule {}
