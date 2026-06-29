import { Controller, Post, UseGuards, Request, UploadedFile, UseInterceptors, Get, Param, Res, Delete } from '@nestjs/common';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import * as express from 'express';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiNotFoundResponse } from '@nestjs/swagger';

@ApiTags('uploads')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  constructor(private uploadsService: UploadsService) {}

  @Post('cv')
  @UseInterceptors(FileInterceptor('file'))
  async uploadCv(
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    const userId = req.user.id;
    const upload = await this.uploadsService.uploadFile(file, userId, 'cv');
    return { id: upload.id, message: 'CV uploaded successfully' };
  }

  @Get('cv')
  async getUserCvs(@Request() req) {
    const userId = req.user.id;
    return this.uploadsService.getUserFiles(userId, 'cv');
  }

  @Get('cv/:id')
  async downloadCv(
    @Param('id') id: string,
    @Request() req,
    @Res() res: express.Response,
  ) {
    const userId = req.user.id;
    const upload = await this.uploadsService.getFileById(id, userId);
    const fileStream = this.uploadsService.getFileStream(upload.filePath);
    const fileInfo = this.uploadsService.getFileInfo(upload.filePath);

    res.set({
      'Content-Type': fileInfo.type,
      'Content-Disposition': `attachment; filename="${upload.originalName}"`,
    });
    fileStream.pipe(res);
  }

  @Delete('cv/:id')
  async deleteCv(
    @Param('id') id: string,
    @Request() req,
  ) {
    const userId = req.user.id;
    await this.uploadsService.deleteFile(id, userId);
    return { message: 'CV deleted successfully' };
  }
}