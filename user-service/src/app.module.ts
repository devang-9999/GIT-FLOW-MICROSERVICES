import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppService } from './app.service';
import { Inbox } from './inbox/inbox.entity';
import { AppController } from './app.controller';
import { MessagingModule } from './messaging/messaging.module';
import { OutboxService } from './services/outbox.service';
import { ScheduleModule } from '@nestjs/schedule';
import { DispatchCronService } from './dispatch/dispatch-cron.service';
import { Outbox } from './outbox/outbox.entity';

@Module({
  imports: [
    ScheduleModule.forRoot(),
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
        entities: [Inbox, Outbox],
        autoLoadEntities: true,
      }),
    }),
    MessagingModule,
  ],
  controllers: [AppController],
  providers: [DispatchCronService, OutboxService, AppService],
})
export class AppModule {}
