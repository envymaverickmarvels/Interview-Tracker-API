import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, Index, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { Round } from './round.entity';
import { User } from '../../users/entities/user.entity';

export enum InterviewMode {
  ONLINE = 'online',
  OFFLINE = 'offline',
}

export enum JobMode {
  WFO = 'wfo',
  WFH = 'wfh',
  HYBRID = 'hybrid',
}

@Entity()
export class Interview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, user => user.interviews)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @Column()
  companyName: string;

  @Column()
  positionApplied: string;

  @Column()
  interviewDate: Date;

  @Column({
    type: 'enum',
    enum: InterviewMode,
  })
  mode: InterviewMode;

  // Conditional fields for online mode
  @Column({ nullable: true })
  meetingLink?: string;

  // Conditional fields for offline mode
  @Column({ nullable: true })
  address?: string;

  @Column()
  consultantPhone: string;

  @Column()
  hrPhone: string;

  @Column()
  numberOfRounds: number;

  @Column({
    type: 'enum',
    enum: JobMode,
  })
  jobMode: JobMode;

  @Column({ nullable: true })
  workLocation?: string; // Required if WFO or Hybrid

  @OneToMany(() => Round, round => round.interview, { cascade: true })
  rounds: Round[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Indexes
  @Index(['userId'])
  userIdIndex: string;

  @Index(['companyName'])
  companyNameIndex: string;

  @Index(['interviewDate'])
  interviewDateIndex: string;

  @Index(['positionApplied'])
  positionIndex: string;
}