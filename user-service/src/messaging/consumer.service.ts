/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, Logger } from '@nestjs/common';
import { RabbitConnection } from './rabbit.connection';
import { DataSource } from 'typeorm';
import { Inbox } from '../inbox/inbox.entity';

@Injectable()
export class ConsumerService {
  private readonly logger = new Logger(ConsumerService.name);

  constructor(
    private readonly rabbit: RabbitConnection,
    private readonly dataSource: DataSource,
  ) {}

  async consume() {
    const conn = await this.rabbit.connect(process.env.RABBITMQ_URL);
    const channel = await conn.createChannel();

    channel.prefetch(10);

    await channel.assertExchange('orders.fanout', 'fanout', { durable: true });
    const q = await channel.assertQueue('orders.queue', { durable: true });
    await channel.bindQueue(q.queue, 'orders.fanout', '');

    const inboxRepo = this.dataSource.getRepository(Inbox);

    this.logger.log('Consumer started...');

    channel.consume(q.queue, async (msg) => {
      if (!msg) return;

      let payload: any;

      try {
        payload = JSON.parse(msg.content.toString());
      } catch (err) {
        this.logger.error('Invalid JSON message');
        channel.nack(msg, false, false);
        return;
      }

      const eventId = payload?.id;

      if (!eventId) {
        this.logger.error('Missing eventId in message');
        channel.nack(msg, false, false);
        return;
      }

      try {
        const existing = await inboxRepo.findOne({
          where: { eventId },
        });

        if (existing) {
          this.logger.warn(`Duplicate message ignored: ${eventId}`);
          channel.ack(msg);
          return;
        }

        const inboxRecord = inboxRepo.create({
          eventId,
          message: payload,
          status: 'PENDING',
        });

        await inboxRepo.save(inboxRecord);

        this.logger.log(`Processing event ${eventId}`);
        this.logger.debug(payload);

        await inboxRepo.update({ eventId }, { status: 'PROCESSED' });

        this.logger.log(`Processed event ${eventId}`);

        channel.ack(msg);
      } catch (err) {
        this.logger.error(`Processing failed for ${eventId}`, err);

        await inboxRepo.update({ eventId }, { status: 'FAILED' });

        channel.nack(msg, false, true);
      }
    });
  }
}
