import { Injectable } from '@nestjs/common';
import { RabbitConnection } from './rabbit.connection';
import { randomUUID } from 'crypto';

@Injectable()
export class PublisherService {
  constructor(private readonly rabbit: RabbitConnection) {}

  async publish(message: any) {
    const conn = await this.rabbit.connect(process.env.RABBITMQ_URL);
    const channel = await conn.createChannel();

    await channel.assertExchange('orders.fanout', 'fanout', { durable: true });

    const event = {
      id: randomUUID(),
      type: 'ORDER_CREATED',
      message,
      createdAt: new Date(),
    };

    channel.publish('orders.fanout', '', Buffer.from(JSON.stringify(event)), {
      persistent: true,
    });

    console.log('Published event:', event.id);
    await channel.close();
  }
}
