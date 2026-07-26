import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import archiver from 'archiver';
import { S3 } from 'aws-sdk';
import axios from 'axios';
import { customAlphabet } from 'nanoid';
import PQueue from 'p-queue';
import sharp from 'sharp';
import { BusinessException } from '~/system/exceptions';
import { ImageOptimizationUtil } from '~/utils';
import { DownloadImagesAsZipDto } from './dto/download-images-as-zip.dto';

const nanoid = customAlphabet('0123456789abcdefghijklmnopqrstuvwxyz', 10);

type DownloadedImageFile = {
  fileName: string;
  buffer: Buffer;
};

type DownloadImagesAsZipResult = {
  buffer: Buffer;
  filename: string;
  totalUrls: number;
  successCount: number;
  skippedCount: number;
};

@Injectable()
export class UploadFileService {
  private readonly logger = new Logger(UploadFileService.name);
  AWS_S3_BUCKET_NAME: string;
  s3: S3;
  constructor(private readonly configService: ConfigService) {
    this.AWS_S3_BUCKET_NAME =
      this.configService.get<string>('AWS_S3_BUCKET_NAME') || '';
    const ACCESS_KEY_ID = this.configService.get<string>(
      'AWS_S3_ACCESS_KEY_ID',
    );
    const SECRET_ACCESS_KEY = this.configService.get<string>(
      'AWS_S3_SECRET_ACCESS_KEY',
    );

    this.s3 = new S3({
      accessKeyId: ACCESS_KEY_ID,
      secretAccessKey: SECRET_ACCESS_KEY,
    });
  }

  async uploadSingle(file: Express.Multer.File, isHD?: string) {
    const isHd = isHD === 'true';
    const current = new Date();
    const temp: string[] = file.originalname
      ? file.originalname.split('.')
      : [];
    const ext = temp.length > 1 ? `.${temp[temp.length - 1]}` : '';
    const LINK_UPLOAD_S3 = process.env.LINK_UPLOAD_S3;
    const fileNameOrigin = temp.length > 0 ? `${temp[0].slice(0, 10)}` : '';
    const imageExtensions = [
      'jpg',
      'jpeg',
      'jpe',
      'png',
      'webp',
      'svg',
      'bmp',
      'tiff',
      'tif',
    ]; // phần đuôi của file hình ảnh
    const pdfExtensions = ['pdf', 'PDF']; // phần đuôi file pdf
    const originalBuffer = file.buffer;
    const fileNanoid = nanoid();

    const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}${fileNanoid}-${fileNameOrigin}${ext}`;
    const key = `${LINK_UPLOAD_S3}/${fileName}`;
    const params: AWS.S3.Types.PutObjectRequest = {
      Bucket: this.AWS_S3_BUCKET_NAME,
      Key: key, // File name you want to save as in S3
      Body: file.buffer,
      ACL: 'public-read',
    };
    // Upload for wehsite version
    let fileExtension = '';
    if (temp.length > 1) {
      fileExtension = temp[temp.length - 1];
      if (imageExtensions.includes(fileExtension)) {
        // Bỏ qua scale chất lượng nếu isHD = true
        if (!isHd && file.size > 102400) {
          const optimized = await ImageOptimizationUtil.optimizeBuffer(
            file.buffer,
            {
              maxWidth: 1920,
              maxHeight: 1080,
              quality: 50,
              format: 'webp',
              stripMetadata: true,
            },
          );
          file.buffer = optimized.buffer;
          params.Body = optimized.buffer;
        }
        params.ContentType = `image/${fileExtension}`;
      } else if (pdfExtensions.includes(fileExtension))
        params.ContentType = 'application/pdf';
    }

    // Upload mobile version (resize max-width 420, suffix -mobile)
    let mobileFileNameBase: string | undefined;
    let mobileParams: AWS.S3.Types.PutObjectRequest | undefined;

    if (imageExtensions.includes(fileExtension) && file.size > 0) {
      let mobileBuffer: Buffer;
      let mobileExt: string;
      let mobileContentType: string;

      if (isHd) {
        const resized = await sharp(originalBuffer)
          .resize(420, 99999, { fit: 'inside', withoutEnlargement: true })
          .toBuffer();
        mobileBuffer = resized;
        mobileExt = ext;
        mobileContentType = `image/${fileExtension}`;
      } else {
        const mobileFormat: 'jpeg' | 'png' | 'webp' | 'auto' =
          fileExtension === 'png'
            ? 'png'
            : fileExtension === 'webp'
              ? 'webp'
              : 'jpeg';
        const mobileOptimized = await ImageOptimizationUtil.optimizeBuffer(
          originalBuffer,
          {
            maxWidth: 420,
            maxHeight: 99999,
            quality: 80,
            format: mobileFormat,
            stripMetadata: true,
          },
        );
        mobileBuffer = mobileOptimized.buffer;
        mobileExt = ext;
        mobileContentType = `image/${fileExtension}`;
      }
      mobileFileNameBase = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}${fileNanoid}-${fileNameOrigin}-mobile${mobileExt}`;
      mobileParams = {
        Bucket: this.AWS_S3_BUCKET_NAME,
        Key: `${LINK_UPLOAD_S3}/${mobileFileNameBase}`,
        Body: mobileBuffer,
        ACL: 'public-read',
        ContentType: mobileContentType,
      };
    }

    const webResult = await this.s3.upload(params).promise();
    const fileUrl = isHd ? `${webResult.Location}?isHD=1` : webResult.Location;

    // Upload mobile version lên S3
    let mobileFileUrl: string | undefined;
    let mobileFileName: string | undefined;
    if (mobileParams) {
      const mobileResult = await this.s3.upload(mobileParams).promise();
      mobileFileUrl = mobileResult.Location;
      mobileFileName = mobileFileNameBase;
    }
    return {
      fileName,
      fileUrl,
      urlResize: mobileFileUrl,
      mobileFileUrl,
      mobileFileName,
      isHD: isHd,
    };
  }

  async uploadFile(files: Array<Express.Multer.File>) {
    const lstTask = [];
    for (const file of files) {
      lstTask.push(this.uploadSingle(file));
    }

    return Promise.all(lstTask);
  }

  async uploadBuffer(
    buffer: Buffer,
    originalName: string,
    originalUrl: string,
    contentType?: string,
  ): Promise<{
    fileName: string;
    fileUrl: string;
    size: number;
    isSkipped: boolean;
  }> {
    const current = new Date();
    const temp: string[] = originalName ? originalName.split('.') : [];
    const fileNameOrigin =
      temp.length > 0 ? `${temp[0].slice(0, 10)}` : 'optimized';
    const LINK_UPLOAD_S3 = process.env.LINK_UPLOAD_S3;

    let fileExtension =
      temp.length > 1 ? temp[temp.length - 1].toLowerCase() : '';
    const imageExtensions = [
      'jpg',
      'jpeg',
      'jpe',
      'png',
      'webp',
      'svg',
      'bmp',
      'tiff',
      'tif',
    ];

    let uploadBody = buffer;
    const shouldOptimize =
      temp.length > 1 &&
      imageExtensions.includes(fileExtension) &&
      buffer.length > 102400;

    if (shouldOptimize) {
      const optimized = await ImageOptimizationUtil.optimizeBuffer(buffer, {
        maxWidth: 1920,
        maxHeight: 1080,
        quality: 50,
        format: 'webp',
        stripMetadata: true,
      });
      uploadBody = optimized.buffer;
      fileExtension = 'webp';
    }

    const reductionRatio = (buffer.length - uploadBody.length) / buffer.length;
    const isTrivialReduction = reductionRatio < 0.2;

    this.logger.debug(
      `Original file size: ${buffer.length} bytes, Optimized file size: ${uploadBody.length} bytes, Reduction ratio: ${reductionRatio.toFixed(2)}`,
    );

    if (isTrivialReduction) {
      this.logger.debug(`Trivial reduction for ${originalUrl}`);
      return {
        fileUrl: originalUrl,
        fileName: originalName,
        size: buffer.length,
        isSkipped: true,
      };
    }

    const ext = fileExtension ? `.${fileExtension}` : '';
    const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}${nanoid()}-${fileNameOrigin}${ext}`;
    const key = `${LINK_UPLOAD_S3}/${fileName}`;

    const params: AWS.S3.Types.PutObjectRequest = {
      Bucket: this.AWS_S3_BUCKET_NAME,
      Key: key,
      Body: uploadBody,
      ACL: 'public-read',
    };

    if (contentType) {
      params.ContentType = contentType;
    } else if (fileExtension && imageExtensions.includes(fileExtension)) {
      params.ContentType = `image/${fileExtension}`;
    }

    const finalSize = uploadBody.length;

    return new Promise<any>((resolve, reject) => {
      this.s3.upload(params, (err: any, data: any) => {
        if (err) {
          reject(err);
        } else {
          resolve({
            fileName,
            fileUrl: data.Location,
            size: finalSize,
            isSkipped: false,
          });
        }
      });
    });
  }

  async uploadSinglePDF(data: any) {
    const current = new Date();
    const LINK_UPLOAD_S3 = process.env.LINK_UPLOAD_S3;
    const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}-${nanoid()}.pdf`;
    const key = `${LINK_UPLOAD_S3}/${fileName}`;
    const params = {
      Bucket: this.AWS_S3_BUCKET_NAME,
      Key: key, // File name you want to save as in S3
      Body: data,
      ACL: 'public-read',
      // ContentType: 'image/jpeg',
    };
    return new Promise<any>((resolve, reject) => {
      this.s3.upload(params, (err: any, data: any) => {
        if (err) {
          reject(err);
        } else {
          resolve({ fileName, fileUrl: data.Location });
        }
      });
    });
  }

  async uploadFromBase64(base64Data: string, mimeType: string = 'image/jpeg') {
    try {
      // Remove data URL prefix if present (e.g., "data:image/jpeg;base64,")
      const base64Content = base64Data.replace(
        /^data:image\/[a-z]+;base64,/,
        '',
      );

      // Convert base64 to buffer
      const buffer = Buffer.from(base64Content, 'base64');

      // Determine file extension from mime type
      const extensionMap: { [key: string]: string } = {
        'image/jpeg': '.jpg',
        'image/jpg': '.jpg',
        'image/png': '.png',
        'image/gif': '.gif',
        'image/webp': '.webp',
        'image/svg+xml': '.svg',
      };

      const ext = extensionMap[mimeType] || '.jpg';

      const current = new Date();
      const LINK_UPLOAD_S3 = process.env.LINK_UPLOAD_S3;
      const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}-${nanoid()}${ext}`;
      const key = `${LINK_UPLOAD_S3}/${fileName}`;

      const params = {
        Bucket: this.AWS_S3_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ACL: 'public-read',
        ContentType: mimeType,
      };

      return new Promise<{ fileName: string; fileUrl: string; isHD?: boolean }>(
        (resolve, reject) => {
          this.s3.upload(params, (err: any, data: any) => {
            if (err) {
              reject(err);
            } else {
              resolve({ fileName, fileUrl: data.Location, isHD: false });
            }
          });
        },
      );
    } catch (error: any) {
      throw new BusinessException(
        `Failed to upload base64 image: ${error.message}`,
      );
    }
  }

  async downloadImagesAsZip(
    payload: DownloadImagesAsZipDto,
  ): Promise<DownloadImagesAsZipResult> {
    const queue = new PQueue({ concurrency: 5 });
    const downloadTasks = payload.imageUrls.map((imageUrl, index) =>
      queue.add(() => this.downloadImageFile(imageUrl, index + 1)),
    );

    const downloadResults = await Promise.all(downloadTasks);
    const downloadedFiles = downloadResults.filter(
      (file): file is DownloadedImageFile => file !== null,
    );

    if (downloadedFiles.length === 0) {
      throw new BusinessException('No valid images could be downloaded');
    }

    const zipBuffer = await this.createZipBuffer(downloadedFiles);
    const safeTitle = this.normalizeZipTitle(payload.fileTitle);

    return {
      buffer: zipBuffer,
      filename: `${safeTitle}.zip`,
      totalUrls: payload.imageUrls.length,
      successCount: downloadedFiles.length,
      skippedCount: payload.imageUrls.length - downloadedFiles.length,
    };
  }

  private async downloadImageFile(
    imageUrl: string,
    index: number,
  ): Promise<DownloadedImageFile | null> {
    try {
      const response = await axios.get<ArrayBuffer>(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 15000,
        maxRedirects: 5,
      });

      const contentTypeHeader = String(
        response.headers['content-type'] || '',
      ).toLowerCase();
      if (contentTypeHeader && !contentTypeHeader.startsWith('image/')) {
        return null;
      }

      const fileExtension = this.resolveImageExtension(
        contentTypeHeader,
        imageUrl,
      );
      const imageBuffer = Buffer.from(response.data);
      if (!imageBuffer.length) {
        return null;
      }

      return {
        fileName: `image-${index}${fileExtension}`,
        buffer: imageBuffer,
      };
    } catch {
      return null;
    }
  }

  private resolveImageExtension(contentType: string, imageUrl: string): string {
    const extensionFromContentType = this.extensionFromContentType(contentType);
    if (extensionFromContentType) {
      return extensionFromContentType;
    }

    const extensionFromUrl = this.extensionFromUrl(imageUrl);
    if (extensionFromUrl) {
      return extensionFromUrl;
    }

    return '.jpg';
  }

  private extensionFromContentType(contentType: string): string | null {
    if (!contentType) {
      return null;
    }

    const normalizedType = contentType.split(';')[0].trim();
    const extensionByContentType = {
      'image/avif': '.avif',
      'image/bmp': '.bmp',
      'image/gif': '.gif',
      'image/heic': '.heic',
      'image/heif': '.heif',
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/svg+xml': '.svg',
      'image/tiff': '.tiff',
      'image/webp': '.webp',
    };

    return extensionByContentType[normalizedType] || null;
  }

  private extensionFromUrl(imageUrl: string): string | null {
    try {
      const pathname = new URL(imageUrl).pathname.toLowerCase();
      const match = pathname.match(/\.[a-z0-9]+$/);
      if (!match) {
        return null;
      }

      const extension = match[0];
      const validImageExtensions = new Set([
        '.avif',
        '.bmp',
        '.gif',
        '.heic',
        '.heif',
        '.jpeg',
        '.jpg',
        '.png',
        '.svg',
        '.tif',
        '.tiff',
        '.webp',
      ]);

      if (!validImageExtensions.has(extension)) {
        return null;
      }

      return extension;
    } catch {
      return null;
    }
  }

  private normalizeZipTitle(fileTitle: string): string {
    const sanitizedTitle = fileTitle
      .trim()
      .replace(/[^a-zA-Z0-9-_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');

    return sanitizedTitle || 'images';
  }

  private createZipBuffer(files: DownloadedImageFile[]): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const archive = archiver('zip', { zlib: { level: 9 } });
      const zipChunks: Buffer[] = [];

      archive.on('data', (chunk) => {
        zipChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });

      archive.on('warning', (warning) => {
        const warningCode = (warning as NodeJS.ErrnoException).code;
        if (warningCode !== 'ENOENT') {
          reject(warning);
        }
      });

      archive.on('error', (error) => reject(error));
      archive.on('end', () => resolve(Buffer.concat(zipChunks)));

      files.forEach((file) => {
        archive.append(file.buffer, { name: file.fileName });
      });

      void archive.finalize();
    });
  }
}
