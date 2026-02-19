import { Injectable } from '@nestjs/common';
import { Outbox } from '../outbox/outbox.entity';
import { DataSource } from 'typeorm';

@Injectable()
export class OutboxService {
  constructor(private readonly dataSource: DataSource) {}

  async getPendingMsg() {
    return this.dataSource.transaction(async (manager) => {
      const messages = await manager
        .getRepository(Outbox)
        .createQueryBuilder('outbox')
        .where('outbox.status = :status', { status: 'PENDING' })
        .setLock('pessimistic_write')
        .setOnLocked('skip_locked')
        .getMany();

      for (const msg of messages) {
        msg.status = 'PROCESSING';
      }

      await manager.save(messages);

      return messages;
    });
  }

  async markDispatched(id: string) {
    await this.dataSource
      .getRepository(Outbox)
      .update(id, { status: 'COMPLETED' });
  }

  async markFailed(id: string) {
    await this.dataSource
      .getRepository(Outbox)
      .update(id, { status: 'FAILED' });
  }
}

// import { Injectable } from '@nestjs/common';
// import { Outbox } from '../outbox/outbox.entity';
// import { DataSource } from 'typeorm';

// @Injectable()
// export class OutboxService {
//   constructor(private readonly dataSource: DataSource) {}

//   async getPendingMsg() {
//     const outboxRepo = this.dataSource.getRepository(Outbox);
//     const pendingMsg = await outboxRepo.find({ where: { status: 'PENDING' } });
//     return pendingMsg;
//   }

//   async markDispatched(id: string) {
//     const outboxRepo = this.dataSource.getRepository(Outbox);
//     await outboxRepo.update(id, { status: 'COMPLETED' });
//   }
// }
