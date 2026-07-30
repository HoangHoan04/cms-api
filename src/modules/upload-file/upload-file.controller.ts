import {
  BadRequestException,
  Body,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  Res,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { JwtAuthGuard } from '~/common/guards';
import { DefController, DefPost } from '~/core/decorator';
import { UploadFileService } from './upload-file.service';
import { DownloadImagesAsZipDto } from './dto/download-images-as-zip.dto';
@ApiTags('UploadFile')
@UseGuards(JwtAuthGuard)
@DefController('upload-file')
export class UploadFileController {
  constructor(private readonly service: UploadFileService) {}

  @ApiOperation({ summary: 'Upload single file - tự động phân loại' })
  @DefPost('upload-single')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingle(@UploadedFile() file: Express.Multer.File) {
    return await this.service.uploadSingle(file);
  }

  @ApiOperation({ summary: 'Upload multiple files - tự động phân loại' })
  @DefPost('upload-multi')
  @UseInterceptors(FilesInterceptor('files'))
  async uploadMulti(@UploadedFiles() files: Array<Express.Multer.File>) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Danh sách file trống');
    }
    return await this.service.uploadMulti(files);
  }

  @ApiOperation({ summary: 'Upload ảnh' })
  @DefPost('upload-image')
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    return await this.service.uploadImage(file);
  }

  @ApiOperation({ summary: 'Upload audio' })
  @DefPost('upload-audio')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAudio(@UploadedFile() file: Express.Multer.File) {
    return await this.service.uploadAudio(file);
  }

  @ApiOperation({ summary: 'Upload document' })
  @DefPost('upload-document')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(@UploadedFile() file: Express.Multer.File) {
    return await this.service.uploadDocument(file);
  }

  @ApiOperation({
    summary: 'Upload file lên Catbox.moe (miễn phí, không giới hạn)',
  })
  @DefPost('upload-catbox')
  @UseInterceptors(FileInterceptor('file'))
  async uploadCatbox(@UploadedFile() file: Express.Multer.File) {
    return await this.service.uploadCatbox(file);
  }

  @ApiOperation({ summary: 'Upload từ URL lên Catbox.moe' })
  @DefPost('upload-catbox-url')
  async uploadCatboxUrl(@Body('url') url: string) {
    return await this.service.uploadToCatboxFromUrl(url);
  }

  @ApiOperation({ summary: 'Upload file lên AWS S3' })
  @DefPost('upload-s3')
  @UseInterceptors(FileInterceptor('file'))
  async uploadS3(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
  ) {
    return await this.service.uploadS3(file, folder);
  }

  @ApiOperation({ summary: 'Upload single S3 optimized' })
  @DefPost('upload-single-s3')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingleS3(
    @UploadedFile() file: Express.Multer.File,
    @Body('isHD') isHD?: string,
  ) {
    return await this.service.uploadSingleS3(file, isHD);
  }

  @ApiOperation({ summary: 'Upload multi S3 optimized' })
  @DefPost('upload-multi-s3')
  @UseInterceptors(FilesInterceptor('files'))
  async uploadMultiS3(@UploadedFiles() files: Array<Express.Multer.File>) {
    if (!files || files.length === 0) {
      throw new BadRequestException('Danh sách file trống');
    }
    return await this.service.uploadFileS3(files);
  }

  @ApiOperation({ summary: 'Tải ảnh về dạng zip' })
  @DefPost('download-images-zip')
  async downloadImagesZip(
    @Body() payload: DownloadImagesAsZipDto,
    @Res() res: Response,
  ) {
    const result = await this.service.downloadImagesAsZip(payload);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${result.filename}"`,
    );
    res.send(result.buffer);
  }
}
