import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  UploadApiOptions,
  UploadApiResponse,
  v2 as cloudinary,
} from 'cloudinary';
import { randomBytes, createHash } from 'crypto';
import { createReadStream, existsSync, promises as fsPromises } from 'fs';
import * as AWS from 'aws-sdk';
import axios from 'axios';
import archiver from 'archiver';
import { customAlphabet } from 'nanoid';
import PQueue from 'p-queue';
import sharp from 'sharp';
import { DownloadImagesAsZipDto } from './dto/download-images-as-zip.dto';
import { BusinessException } from '~/system/exceptions';
import { ImageOptimizationUtil } from '~/utils';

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

const IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/avif',
];

const AUDIO_MIMES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/webm',
  'audio/x-m4a',
  'audio/aac',
];

const DOCUMENT_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
];

@Injectable()
export class UploadFileService {
  private readonly logger = new Logger(UploadFileService.name);
  private readonly catboxApiUrl = 'https://catbox.moe/user/api.php';
  private readonly catboxUserhash: string;
  private readonly s3: AWS.S3 | null = null;
  private readonly s3Bucket: string;
  private readonly s3LinkUpload: string;

  constructor(private readonly configService: ConfigService) {
    this.catboxUserhash =
      this.configService.get<string>('CATBOX_USERHASH') || '';

    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    if (!cloudName || !apiKey || !apiSecret) {
      throw new InternalServerErrorException(
        'Thiếu cấu hình Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)',
      );
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    const s3AccessKeyId = this.configService.get<string>('AWS_S3_ACCESS_KEY_ID') || '';
    const s3SecretAccessKey = this.configService.get<string>('AWS_S3_SECRET_ACCESS_KEY') || '';
    this.s3Bucket = this.configService.get<string>('AWS_S3_BUCKET_NAME') || '';
    this.s3LinkUpload = this.configService.get<string>('LINK_UPLOAD_S3') || '';

    if (s3AccessKeyId && s3SecretAccessKey) {
      this.s3 = new AWS.S3({
        accessKeyId: s3AccessKeyId,
        secretAccessKey: s3SecretAccessKey,
        signatureVersion: 'v4',
      });
    }
  }

  private generateFileId(): string {
    const now = new Date();
    const random = randomBytes(6).toString('hex');
    return `${now.getFullYear()}${now.getMonth() + 1}${now.getDate()}-${random}`;
  }

  private detectFileCategory(
    mimetype: string,
  ): 'image' | 'audio' | 'document' | 'other' {
    if (IMAGE_MIMES.includes(mimetype)) return 'image';
    if (AUDIO_MIMES.includes(mimetype)) return 'audio';
    if (DOCUMENT_MIMES.includes(mimetype)) return 'document';
    return 'other';
  }

  private getExtension(mimetype: string): string {
    const map: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
      'image/avif': 'avif',
      'audio/mpeg': 'mp3',
      'audio/mp3': 'mp3',
      'audio/wav': 'wav',
      'audio/ogg': 'ogg',
      'audio/webm': 'webm',
      'audio/x-m4a': 'm4a',
      'audio/aac': 'aac',
      'video/mp4': 'mp4',
      'video/webm': 'webm',
      'video/quicktime': 'mov',
      'video/x-matroska': 'mkv',
      'application/pdf': 'pdf',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        'docx',
      'application/vnd.ms-powerpoint': 'ppt',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation':
        'pptx',
      'text/plain': 'txt',
      'text/csv': 'csv',
    };
    return map[mimetype] || 'bin';
  }

  private async uploadToCloudinary(
    file: Express.Multer.File,
    folder?: string,
  ): Promise<{ fileName: string; fileUrl: string; checksum: string }> {
    const folderName = folder || 'wio-images';
    const fileId = this.generateFileId();
    const ext = this.getExtension(file.mimetype);

    const options: UploadApiOptions = {
      folder: folderName,
      public_id: fileId,
      resource_type: 'auto',
    };

    try {
      const checksum = createHash('sha256').update(file.buffer).digest('hex');
      const base64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
      const result: UploadApiResponse = await cloudinary.uploader.upload(
        base64,
        options,
      );
      return { fileName: `${fileId}.${ext}`, fileUrl: result.secure_url, checksum };
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      const errorMessage = err instanceof Error ? err.message : String(err);
      throw new InternalServerErrorException(
        `Upload Cloudinary thất bại: ${errorMessage}`,
      );
    }
  }

  private async uploadToCatbox(
    file: Express.Multer.File,
  ): Promise<{ fileName: string; fileUrl: string; checksum: string }> {
    const ext = this.getExtension(file.mimetype);
    const fileName = `${this.generateFileId()}.${ext}`;

    const formData = new FormData();
    formData.append('reqtype', 'fileupload');
    if (this.catboxUserhash) {
      formData.append('userhash', this.catboxUserhash);
    }
    const blob = new Blob([new Uint8Array(file.buffer)], {
      type: file.mimetype,
    });
    formData.append('fileToUpload', blob, file.originalname);

    try {
      const checksum = createHash('sha256').update(file.buffer).digest('hex');
      const response = await fetch(this.catboxApiUrl, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        throw new Error(`Catbox API returned status ${response.status}`);
      }
      const fileUrl = (await response.text()).trim();
      return { fileName, fileUrl, checksum };
    } catch (err) {
      throw new InternalServerErrorException(
        `Upload Catbox thất bại: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async uploadToCatboxFromUrl(
    url: string,
  ): Promise<{ fileName: string; fileUrl: string; storage: string }> {
    if (!url) throw new BadRequestException('URL is required');

    const formData = new FormData();
    formData.append('reqtype', 'urlupload');
    if (this.catboxUserhash) {
      formData.append('userhash', this.catboxUserhash);
    }
    formData.append('url', url);

    try {
      const response = await fetch(this.catboxApiUrl, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        throw new Error(`Catbox API returned status ${response.status}`);
      }
      const fileUrl = (await response.text()).trim();
      const fileName = url.split('/').pop() || `${this.generateFileId()}.bin`;
      return { fileName, fileUrl, storage: 'catbox' };
    } catch (err) {
      throw new InternalServerErrorException(
        `Upload URL to Catbox thất bại: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async uploadCatbox(
    file: Express.Multer.File,
  ): Promise<{ fileName: string; fileUrl: string; storage: string; checksum?: string }> {
    if (!file) throw new BadRequestException('File is required');
    const result = await this.uploadToCatbox(file);
    return { ...result, storage: 'catbox' };
  }

  async uploadImage(
    file: Express.Multer.File,
    folder?: string,
  ): Promise<{ fileName: string; fileUrl: string; storage: string; checksum?: string }> {
    if (!file) throw new BadRequestException('File is required');
    const result = await this.uploadToCloudinary(file, folder);
    return { ...result, storage: 'cloudinary' };
  }

  async uploadAudio(
    file: Express.Multer.File,
    folder?: string,
  ): Promise<{ fileName: string; fileUrl: string; storage: string; checksum?: string }> {
    if (!file) throw new BadRequestException('File is required');
    const result = await this.uploadToCloudinary(file, folder || 'wio-audio');
    return { ...result, storage: 'cloudinary' };
  }

  async uploadAudioFromStream(
    stream: NodeJS.ReadableStream,
    folder?: string,
    mimeType = 'audio/webm',
  ): Promise<{ fileName: string; fileUrl: string; storage: string }> {
    if (!stream) throw new BadRequestException('Stream is required');
    const result = await this.uploadStreamToCloudinary(
      stream,
      folder || 'wio-audio-background',
      mimeType,
    );
    return { ...result, storage: 'cloudinary' };
  }

  async uploadAudioFromFilePath(
    filePath: string,
    folder?: string,
    mimeType = 'audio/mpeg',
  ): Promise<{ fileName: string; fileUrl: string; storage: string }> {
    if (!filePath) throw new BadRequestException('File path is required');
    if (!existsSync(filePath)) {
      throw new BadRequestException(`File không tồn tại: ${filePath}`);
    }

    const folderName = folder || 'wio-audio-background';

    try {
      const result = await this.uploadLargeToCloudinary(
        filePath,
        folderName,
        mimeType,
      );
      return { ...result, storage: 'cloudinary' };
    } catch (err: any) {
      this.logger.warn(
        `Upload Cloudinary thất bại (${err?.message || err}). Đang chuyển sang Catbox fallback...`,
      );
      try {
        const catboxRes = await this.uploadToCatboxFromFilePath(filePath, mimeType);
        return catboxRes;
      } catch (catboxErr: any) {
        throw new InternalServerErrorException(
          `Tải audio lên storage thất bại: ${err?.message || err}. Fallback: ${catboxErr?.message || catboxErr}`,
        );
      }
    }
  }

  async uploadVideoFromFilePath(
    filePath: string,
    folder?: string,
    mimeType = 'video/mp4',
  ): Promise<{ fileName: string; fileUrl: string; storage: string }> {
    if (!filePath) throw new BadRequestException('File path is required');
    if (!existsSync(filePath)) {
      throw new BadRequestException(`File không tồn tại: ${filePath}`);
    }

    const folderName = folder || 'cms-media-videos';

    try {
      const result = await this.uploadLargeToCloudinary(
        filePath,
        folderName,
        mimeType,
      );
      return { ...result, storage: 'cloudinary' };
    } catch (err: any) {
      this.logger.warn(
        `Upload Cloudinary thất bại (${err?.message || err}). Đang chuyển sang Catbox fallback...`,
      );
      try {
        const catboxRes = await this.uploadToCatboxFromFilePath(filePath, mimeType);
        return catboxRes;
      } catch (catboxErr: any) {
        throw new InternalServerErrorException(
          `Tải video lên storage thất bại: ${err?.message || err}. Fallback: ${catboxErr?.message || catboxErr}`,
        );
      }
    }
  }

  private async uploadLargeToCloudinary(
    filePath: string,
    folder: string,
    mimeType: string,
  ): Promise<{ fileName: string; fileUrl: string }> {
    const fileId = this.generateFileId();
    const ext = this.getExtension(mimeType);

    const options: UploadApiOptions = {
      folder,
      public_id: fileId,
      resource_type: 'video',
      chunk_size: 20000000,
    };

    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_large(filePath, options, (error, result) => {
        if (error) {
          return reject(
            new InternalServerErrorException(
              `Upload Cloudinary large thất bại: ${error.message}`,
            ),
          );
        }
        if (!result) {
          return reject(
            new InternalServerErrorException('Cloudinary returned empty result'),
          );
        }
        resolve({ fileName: `${fileId}.${ext}`, fileUrl: result.secure_url });
      });
    });
  }

  async uploadToCatboxFromFilePath(
    filePath: string,
    mimeType: string,
  ): Promise<{ fileName: string; fileUrl: string; storage: string }> {
    const ext = this.getExtension(mimeType);
    const fileName = `${this.generateFileId()}.${ext}`;

    const fileBuffer = await fsPromises.readFile(filePath);
    const formData = new FormData();
    formData.append('reqtype', 'fileupload');
    if (this.catboxUserhash) {
      formData.append('userhash', this.catboxUserhash);
    }
    const blob = new Blob([new Uint8Array(fileBuffer)], {
      type: mimeType,
    });
    formData.append('fileToUpload', blob, fileName);

    const response = await fetch(this.catboxApiUrl, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) {
      throw new Error(`Catbox API returned status ${response.status}`);
    }
    const fileUrl = (await response.text()).trim();
    return { fileName, fileUrl, storage: 'catbox' };
  }

  private uploadStreamToCloudinary(
    stream: NodeJS.ReadableStream,
    folder: string,
    mimeType: string,
  ): Promise<{ fileName: string; fileUrl: string }> {
    return new Promise((resolve, reject) => {
      const fileId = this.generateFileId();
      const ext = this.getExtension(mimeType);

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          public_id: fileId,
          resource_type: 'video',
          format: ext,
        },
        (error, result) => {
          if (error) {
            return reject(
              new InternalServerErrorException(
                `Upload Cloudinary stream thất bại: ${error.message}`,
              ),
            );
          }
          if (!result) {
            return reject(
              new InternalServerErrorException(
                'Cloudinary returned empty result',
              ),
            );
          }
          resolve({ fileName: `${fileId}.${ext}`, fileUrl: result.secure_url });
        },
      );

      stream.on('error', (err) => {
        reject(
          new InternalServerErrorException(`Stream error: ${err.message}`),
        );
      });

      stream.pipe(uploadStream);
    });
  }

  async uploadDocument(
    file: Express.Multer.File,
    folder?: string,
  ): Promise<{ fileName: string; fileUrl: string; storage: string; checksum?: string }> {
    if (!file) throw new BadRequestException('File is required');
    const result = await this.uploadToCloudinary(
      file,
      folder || 'wio-documents',
    );
    return { ...result, storage: 'cloudinary' };
  }

  async uploadSingle(
    file: Express.Multer.File,
  ): Promise<{ fileName: string; fileUrl: string; storage: string; checksum?: string }> {
    if (!file) throw new BadRequestException('File is required');
    const category = this.detectFileCategory(file.mimetype);

    switch (category) {
      case 'image':
        return this.uploadImage(file);
      case 'audio':
        return this.uploadAudio(file);
      case 'document':
        return this.uploadDocument(file);
      default:
        return this.uploadDocument(file);
    }
  }

  async uploadMulti(
    files: Array<Express.Multer.File>,
  ): Promise<Array<{ fileName: string; fileUrl: string; storage: string; checksum?: string }>> {
    if (!files || files.length === 0) {
      throw new BadRequestException('Danh sách file trống');
    }
    return Promise.all(files.map((f) => this.uploadSingle(f)));
  }

  async uploadSingleS3(file: Express.Multer.File, isHD?: string) {
    if (!this.s3) {
      throw new InternalServerErrorException(
        'AWS S3 chưa được cấu hình (AWS_S3_ACCESS_KEY_ID, AWS_S3_SECRET_ACCESS_KEY)',
      );
    }
    const isHd = isHD === 'true';
    const current = new Date();
    const temp: string[] = file.originalname ? file.originalname.split('.') : [];
    const ext = temp.length > 1 ? `.${temp[temp.length - 1]}` : '';
    const LINK_UPLOAD_S3 = this.s3LinkUpload || '';
    const fileNameOrigin = temp.length > 0 ? `${temp[0].slice(0, 10)}` : '';
    const imageExtensions = ['jpg', 'jpeg', 'jpe', 'png', 'webp', 'svg', 'bmp', 'tiff', 'tif'];
    const pdfExtensions = ['pdf', 'PDF'];
    const originalBuffer = file.buffer;
    const fileNanoid = nanoid();

    const checksum = createHash('sha256').update(file.buffer).digest('hex');

    const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}${fileNanoid}-${fileNameOrigin}${ext}`;
    const key = LINK_UPLOAD_S3 ? `${LINK_UPLOAD_S3}/${fileName}` : fileName;
    const params: AWS.S3.Types.PutObjectRequest = {
      Bucket: this.s3Bucket,
      Key: key,
      Body: file.buffer,
      ACL: 'public-read',
      CacheControl: 'public, max-age=31536000, immutable',
    };

    let fileExtension = '';
    if (temp.length > 1) {
      fileExtension = temp[temp.length - 1].toLowerCase();
      if (imageExtensions.includes(fileExtension)) {
        if (!isHd && file.size > 102400) {
          const optimized = await ImageOptimizationUtil.optimizeBuffer(file.buffer, {
            maxWidth: 1920,
            maxHeight: 1080,
            quality: 50,
            format: 'webp',
            stripMetadata: true,
          });
          file.buffer = optimized.buffer;
          params.Body = optimized.buffer;
        }
        params.ContentType = `image/${fileExtension}`;
      } else if (pdfExtensions.includes(fileExtension)) {
        params.ContentType = 'application/pdf';
      }
    }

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
        const mobileFormat: 'jpeg' | 'png' | 'webp' | 'auto' = fileExtension === 'png' ? 'png' : fileExtension === 'webp' ? 'webp' : 'jpeg';
        const mobileOptimized = await ImageOptimizationUtil.optimizeBuffer(originalBuffer, {
          maxWidth: 420,
          maxHeight: 99999,
          quality: 80,
          format: mobileFormat,
          stripMetadata: true,
        });
        mobileBuffer = mobileOptimized.buffer;
        mobileExt = ext;
        mobileContentType = `image/${fileExtension}`;
      }
      mobileFileNameBase = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}${fileNanoid}-${fileNameOrigin}-mobile${mobileExt}`;
      const mobileKey = LINK_UPLOAD_S3 ? `${LINK_UPLOAD_S3}/${mobileFileNameBase}` : mobileFileNameBase;
      mobileParams = {
        Bucket: this.s3Bucket,
        Key: mobileKey,
        Body: mobileBuffer,
        ACL: 'public-read',
        ContentType: mobileContentType,
      };
    }

    const webResult = await this.s3.upload(params).promise();
    const fileUrl = isHd ? `${webResult.Location}?isHD=1` : webResult.Location;

    let mobileFileUrl: string | undefined;
    let mobileFileName: string | undefined;
    if (mobileParams) {
      const mobileResult = await this.s3.upload(mobileParams).promise();
      mobileFileUrl = mobileResult.Location;
      mobileFileName = mobileFileNameBase;
    }
    return { fileName, fileUrl, urlResize: mobileFileUrl, mobileFileUrl, mobileFileName, isHD: isHd, checksum };
  }

  async uploadFileS3(files: Array<Express.Multer.File>) {
    const lstTask = [];
    for (const file of files) {
      lstTask.push(this.uploadSingleS3(file));
    }
    return Promise.all(lstTask);
  }

  async uploadBufferS3(
    buffer: Buffer,
    originalName: string,
    originalUrl: string,
    contentType?: string,
  ): Promise<{ fileName: string; fileUrl: string; size: number; isSkipped: boolean; checksum?: string }> {
    if (!this.s3) {
      throw new InternalServerErrorException(
        'AWS S3 chưa được cấu hình (AWS_S3_ACCESS_KEY_ID, AWS_S3_SECRET_ACCESS_KEY)',
      );
    }
    const current = new Date();
    const temp: string[] = originalName ? originalName.split('.') : [];
    const fileNameOrigin = temp.length > 0 ? `${temp[0].slice(0, 10)}` : 'optimized';
    const LINK_UPLOAD_S3 = this.s3LinkUpload || '';

    let fileExtension = temp.length > 1 ? temp[temp.length - 1].toLowerCase() : '';
    const imageExtensions = ['jpg', 'jpeg', 'jpe', 'png', 'webp', 'svg', 'bmp', 'tiff', 'tif'];

    let uploadBody = buffer;
    const shouldOptimize =
      temp.length > 1 && imageExtensions.includes(fileExtension) && buffer.length > 102400;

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
      return { fileUrl: originalUrl, fileName: originalName, size: buffer.length, isSkipped: true };
    }

    const ext = fileExtension ? `.${fileExtension}` : '';
    const fileNanoid = nanoid();
    const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}${fileNanoid}-${fileNameOrigin}${ext}`;
    const key = LINK_UPLOAD_S3 ? `${LINK_UPLOAD_S3}/${fileName}` : fileName;

    const params: AWS.S3.Types.PutObjectRequest = {
      Bucket: this.s3Bucket,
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
    const checksum = createHash('sha256').update(uploadBody).digest('hex');

    return new Promise<any>((resolve, reject) => {
      this.s3.upload(params, (err: any, data: any) => {
        if (err) {
          reject(err);
        } else {
          resolve({ fileName, fileUrl: data.Location, size: finalSize, isSkipped: false, checksum });
        }
      });
    });
  }

  async uploadSinglePDFS3(data: any) {
    if (!this.s3) {
      throw new InternalServerErrorException(
        'AWS S3 chưa được cấu hình (AWS_S3_ACCESS_KEY_ID, AWS_S3_SECRET_ACCESS_KEY)',
      );
    }
    const current = new Date();
    const LINK_UPLOAD_S3 = this.s3LinkUpload || '';
    const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}-${nanoid()}.pdf`;
    const key = LINK_UPLOAD_S3 ? `${LINK_UPLOAD_S3}/${fileName}` : fileName;
    const params = {
      Bucket: this.s3Bucket,
      Key: key,
      Body: data,
      ACL: 'public-read',
      ContentType: 'application/pdf',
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

  async uploadFromBase64S3(base64Data: string, mimeType: string = 'image/jpeg') {
    if (!this.s3) {
      throw new InternalServerErrorException(
        'AWS S3 chưa được cấu hình (AWS_S3_ACCESS_KEY_ID, AWS_S3_SECRET_ACCESS_KEY)',
      );
    }
    try {
      const base64Content = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');
      const buffer = Buffer.from(base64Content, 'base64');
      const checksum = createHash('sha256').update(buffer).digest('hex');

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
      const LINK_UPLOAD_S3 = this.s3LinkUpload || '';
      const fileName = `${current.getFullYear()}${current.getMonth() + 1}${current.getDate()}-${nanoid()}${ext}`;
      const key = LINK_UPLOAD_S3 ? `${LINK_UPLOAD_S3}/${fileName}` : fileName;

      const params = {
        Bucket: this.s3Bucket,
        Key: key,
        Body: buffer,
        ACL: 'public-read',
        ContentType: mimeType,
      };

      return new Promise<{ fileName: string; fileUrl: string; isHD?: boolean; checksum?: string }>((resolve, reject) => {
        this.s3.upload(params, (err: any, data: any) => {
          if (err) {
            reject(err);
          } else {
            resolve({ fileName, fileUrl: data.Location, isHD: false, checksum });
          }
        });
      });
    } catch (error) {
      throw new BusinessException(`Failed to upload base64 image: ${error.message}`);
    }
  }

  async downloadImagesAsZip(payload: DownloadImagesAsZipDto): Promise<DownloadImagesAsZipResult> {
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

      const contentTypeHeader = String(response.headers['content-type'] || '').toLowerCase();
      if (contentTypeHeader && !contentTypeHeader.startsWith('image/')) {
        return null;
      }

      const fileExtension = this.resolveImageExtension(contentTypeHeader, imageUrl);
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

      archive.on('data', chunk => {
        zipChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });

      archive.on('warning', warning => {
        const warningCode = (warning as NodeJS.ErrnoException).code;
        if (warningCode !== 'ENOENT') {
          reject(warning);
        }
      });

      archive.on('error', error => reject(error));
      archive.on('end', () => resolve(Buffer.concat(zipChunks)));

      files.forEach(file => {
        archive.append(file.buffer, { name: file.fileName });
      });

      void archive.finalize();
    });
  }

  private async uploadToS3(
    file: Express.Multer.File,
    folder?: string,
  ): Promise<{ fileName: string; fileUrl: string; checksum: string }> {
    if (!this.s3) {
      throw new InternalServerErrorException(
        'AWS S3 chưa được cấu hình (AWS_S3_ACCESS_KEY_ID, AWS_S3_SECRET_ACCESS_KEY)',
      );
    }
    if (!this.s3Bucket) {
      throw new InternalServerErrorException('AWS S3 Bucket name trống');
    }

    const ext = this.getExtension(file.mimetype);
    const fileId = this.generateFileId();
    const fileName = `${fileId}.${ext}`;
    const key = folder ? `${folder}/${fileName}` : fileName;

    try {
      const checksum = createHash('sha256').update(file.buffer).digest('hex');
      const params: AWS.S3.PutObjectRequest = {
        Bucket: this.s3Bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
        CacheControl: 'public, max-age=31536000, immutable',
      };

      await this.s3.putObject(params).promise();

      const fileUrl = this.s3LinkUpload
        ? `${this.s3LinkUpload.replace(/\/+$/, '')}/${key}`
        : `https://${this.s3Bucket}.s3.amazonaws.com/${key}`;

      return { fileName, fileUrl, checksum };
    } catch (err) {
      console.error('AWS S3 upload error:', err);
      throw new InternalServerErrorException(
        `Upload AWS S3 thất bại: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async uploadS3(
    file: Express.Multer.File,
    folder?: string,
  ): Promise<{ fileName: string; fileUrl: string; storage: string; checksum?: string }> {
    if (!file) throw new BadRequestException('File is required');
    const result = await this.uploadToS3(file, folder);
    return { ...result, storage: 's3' };
  }
}
