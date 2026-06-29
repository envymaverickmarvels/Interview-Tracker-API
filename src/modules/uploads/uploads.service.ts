import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Upload } from './entities/upload.entity';
import * as fs from 'fs';
import * as path from 'path';
import * as mime from 'mime-types';
import * as express from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UploadsService {
  private uploadsDir: string;

  constructor(
    @InjectRepository(Upload)
    private uploadsRepository: Repository<Upload>,
    private configService: ConfigService,
  ) {
    this.uploadsDir = this.configService.get<string>('upload.dest') || './uploads';
    // Ensure uploads directory exists
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async uploadFile(file: Express.Multer.File, userId: string, entityType: string): Promise<Upload> {
    // Validate file type (optional, can also be done via Multer)
    const allowedMimeTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file type. Only PDF, DOC, and DOCX are allowed.');
    }

    // Validate file size (5 MB limit)
    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      throw new BadRequestException('File size exceeds the limit of 5 MB.');
    }

    // Generate a unique filename
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    const filePath = path.join(this.uploadsDir, fileName);

    // Write file to disk
    fs.writeFileSync(filePath, file.buffer);

    // Create upload record
    const upload = new Upload();
    upload.userId = userId;
    upload.entityType = entityType;
    upload.originalName = file.originalname;
    upload.fileName = fileName;
    upload.filePath = filePath;
    upload.fileSize = file.size;
    upload.mimeType = file.mimetype;
    upload.uploadedAt = new Date();

    return this.uploadsRepository.save(upload);
  }

  async getUserFiles(userId: string, entityType?: string): Promise<Upload[]> {
    const where: any = { userId };
    if (entityType) {
      where.entityType = entityType;
    }
    return this.uploadsRepository.find({ where });
  }

  async getFileById(id: string, userId: string): Promise<Upload> {
    const upload = await this.uploadsRepository.findOne({
      where: { id, userId },
    });
    if (!upload) {
      throw new NotFoundException(`File with ID ${id} not found for user`);
    }
    return upload;
  }

  async deleteFile(id: string, userId: string): Promise<void> {
    const upload = await this.getFileById(id, userId);

    // Delete file from disk
    if (fs.existsSync(upload.filePath)) {
      fs.unlinkSync(upload.filePath);
    }

    // Delete record from database
    await this.uploadsRepository.remove(upload);
  }

  getFileStream(filePath: string) {
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }
    return fs.createReadStream(filePath);
  }

  getFileInfo(filePath: string) {
    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }
    return {
      path: filePath,
      name: path.basename(filePath),
      type: mime.lookup(filePath) || 'application/octet-stream',
    };
  }
}