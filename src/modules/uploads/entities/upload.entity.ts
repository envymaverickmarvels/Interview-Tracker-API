import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity()
export class Upload {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  entityType: string; // 'cv', 'other', etc.

  @Column()
  originalName: string;

  @Column()
  fileName: string; // The stored filename

  @Column()
  filePath: string; // Full path to the file

  @Column()
  fileSize: number; // Size in bytes

  @Column()
  mimeType: string;

  @CreateDateColumn()
  uploadedAt: Date;

  // Indexes
  @Index(['userId', 'entityType'])
  userEntityIndex: string;
}