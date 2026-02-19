import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('Outbox')
export class Outbox {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('jsonb')
  message: object;

  @Column({ default: 'PENDING' })
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}
