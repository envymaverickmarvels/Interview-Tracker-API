import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Interview } from './interview.entity';

export enum RoundStatus {
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  SELECTED = 'selected',
  REJECTED = 'rejected',
}

@Entity()
export class Round {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  roundNumber: number;

  @Column({
    type: 'enum',
    enum: RoundStatus,
  })
  status: RoundStatus;

  // Conditional fields for completed rounds
  @Column({ nullable: true })
  completedAt?: Date;

  @Column({ nullable: true })
  feedback?: string;

  @ManyToOne(() => Interview, interview => interview.rounds)
  @JoinColumn({ name: 'interviewId' })
  interview: Interview;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Indexes
  @Index(['interviewId', 'roundNumber'])
  interviewRoundIndex: string;
}