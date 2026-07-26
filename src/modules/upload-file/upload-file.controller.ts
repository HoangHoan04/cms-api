import {
  Body,
  Controller,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProduces,
  ApiTags,
} from '@nestjs/swagger';
import { Response } from 'express';
import { JwtAuthGuard } from '~/common/guards';
import { DefPost } from '~/core/decorator';
import { DownloadImagesAsZipDto } from './dto/download-images-as-zip.dto';
import { UploadFileService } from './upload-file.service';

@ApiBearerAuth()
@ApiTags('UploadFile')
@Controller('uploadFiles')
export class UploadFileController {
  constructor(private readonly service: UploadFileService) {}

  @ApiOperation({ summary: 'Upload single file S3' })
  @DefPost('upload-single-s3')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingle(
    @UploadedFile() file: Express.Multer.File,
    @Body('isHD') isHD?: string,
  ) {
    return await this.service.uploadSingle(file, isHD);
  }

  @ApiOperation({ summary: 'Upload multi file S3' })
  @DefPost('upload-multi-s3')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('files'))
  async uploadFile(@UploadedFiles() files: Array<Express.Multer.File>) {
    return await this.service.uploadFile(files);
  }

  @ApiOperation({ summary: 'Download images as ZIP file' })
  @ApiProduces('application/zip')
  @DefPost('download-images-as-zip', { bodyType: DownloadImagesAsZipDto })
  async downloadImagesAsZip(
    @Body() body: DownloadImagesAsZipDto,
    @Res() res: Response,
  ) {
    const result = await this.service.downloadImagesAsZip(body);

    res.status(200);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${result.filename}"`,
    );
    res.setHeader('Content-Length', result.buffer.length);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Total-Urls', String(result.totalUrls));
    res.setHeader('X-Success-Count', String(result.successCount));
    res.setHeader('X-Skipped-Count', String(result.skippedCount));
    res.end(result.buffer);
  }
}
