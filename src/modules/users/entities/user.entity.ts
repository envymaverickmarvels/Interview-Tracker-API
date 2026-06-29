import { Entity, Column, PrimaryGeneratedColumn, Index, Unique, OneToMany } from 'typeorm';
import { Interview } from '../../interviews/entities/interview.entity';

export enum Role {
  ADMIN = 'admin',
  USER = 'user',
}

export enum JobStatus {
  EMPLOYED = 'employed',
  UNEMPLOYED = 'unemployed',
  SERVING_NOTICE_PERIOD = 'serving_notice_period',
}

@Entity()
@Unique(['email'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fullName: string;

  @Column()
  dateOfBirth: Date;

  @Column()
  currentRole: string;

  @Column({ nullable: true })
  professionalSummary?: string;

  @Column('simple-array')
  skills: string[];

  @Column('simple-array')
  languages: string[];

  @Column()
  @Index()
  email: string;

  @Column()
  phoneNumber: string;

  @Column({ nullable: true })
  panNumber?: string;

  @Column({ nullable: true })
  epfNumber?: string;

  @Column({
    type: 'enum',
    enum: JobStatus,
  })
  currentJobStatus: JobStatus;

  @Column()
  noticePeriodDuration: number;

  @Column('simple-array')
  preferredLocations: string[];

  @Column({ nullable: true })
  cvUrl?: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.USER,
  })
  role: Role;

  // Relationships
  @OneToMany(() => Interview, interview => interview.user)
  interviews: Interview[];
}