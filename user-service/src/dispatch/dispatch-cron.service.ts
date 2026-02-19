import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { OutboxService } from '../services/outbox.service';
import { PublisherService } from '../messaging/publisher.service';

@Injectable()
export class DispatchCronService {
  private readonly logger = new Logger(DispatchCronService.name);

  private isRunning = false;

  constructor(
    private readonly outbox: OutboxService,
    private readonly publisher: PublisherService,
  ) {}

  @Cron('*/5 * * * * *')
  async dispatchMessages() {
    if (this.isRunning) {
      this.logger.warn('Previous dispatch still running, skipping...');
      return;
    }

    this.isRunning = true;

    try {
      this.logger.log('Checking outbox...');

      const messages = await this.outbox.getPendingMsg();

      if (!messages.length) {
        this.logger.log('No pending messages');
        return;
      }

      for (const msg of messages) {
        try {
          await this.publisher.publish(msg);
          await this.outbox.markDispatched(msg.id);
          this.logger.log(`Dispatched ${msg.id}`);
        } catch (err) {
          this.logger.error(`Publish failed for ${msg.id}`, err);
          await this.outbox.markFailed(msg.id);
        }
      }
    } catch (err) {
      this.logger.error('Dispatch cron failed', err);
    } finally {
      this.isRunning = false;
    }
  }
}
