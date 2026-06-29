import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';
import { User } from '@/modules/users/entities/user.entity';

@Entity()
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  token: string;

  @Column()
  userId: string;

  @Column()
  expiryDate: Date;

  @Index()
  @Column({ default: false })
  isUsed: boolean;

  @Column({ default: false })
  isRevoked: boolean;
}