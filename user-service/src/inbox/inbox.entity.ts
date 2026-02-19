import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Inbox')
export class Inbox {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('jsonb')
  message: object;

  @Column({ unique: true })
  eventId: string;

  @Column({ default: 'PENDING' })
  status: 'PENDING' | 'PROCESSED' | 'FAILED';

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  receivedAt: Date;
}
