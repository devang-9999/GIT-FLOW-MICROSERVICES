import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from '../data-source';

import { DispatchCronService } from './dispatch-cron.service';
import { MessagingModule } from '../messaging/messaging.module';
import { OutboxService } from '../services/outbox.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot(dataSourceOptions),
    MessagingModule,
  ],
  providers: [DispatchCronService, OutboxService],
})
export class DispatchModule {}
