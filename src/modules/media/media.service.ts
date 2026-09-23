import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { createHash } from 'crypto';
import { existsSync, promises as fsPromises } from 'fs';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { MediaEntity } from '~/entities';
import { MediaRepository } from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import { UploadFileService } from '../upload-file/upload-file.service';
import { YoutubeAudioResult } from '../youtube-video/interfaces';
import { YoutubeAudioService } from '../youtube-video/youtube-audio.service';
import { VideoOptimizeService } from './video-optimize.service';
import {
  CreateMediaDto,
  FilterMediaDto,
  ImportYoutubeDto,
  UpdateMediaDto,
  UpdateMediaStatusDto,
} from './dto';

const MAX_MEDIA_BYTES = 200 * 1024 * 1024;
const WARN_MEDIA_BYTES = 50 * 1024 * 1024;

const EXT_BY_TYPE: Record<string, string[]> = {
  VIDEO: ['mp4', 'webm', 'mov', 'm4v'],
  IMAGE: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
  AUDIO: ['mp3', 'aac', 'm4a', 'wav', 'ogg'],
  HTML5: ['html', 'htm'],
  STREAM: [],
};

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly repo: MediaRepository,
    private readonly actionLogService: ActionLogService,
    private readonly videoOptimize: VideoOptimizeService,
    private readonly youtubeService: YoutubeAudioService,
    private readonly uploadFileService: UploadFileService,
  ) {}

  private extensionOf(url: string): string {
    try {
      const path = new URL(url).pathname;
      return path.split('.').pop()?.toLowerCase() || '';
    } catch {
      return url.split('?')[0].split('.').pop()?.toLowerCase() || '';
    }
  }

  private validateMediaInput(dto: CreateMediaDto | UpdateMediaDto): string[] {
    const warnings: string[] = [];
    const fileType = dto.fileType;
    const fileUrl = dto.fileUrl;
    const fileSize = dto.fileSize;

    if (fileSize != null && fileSize > MAX_MEDIA_BYTES) {
      throw new BadRequestException(
        `File quá lớn (${fileSize} bytes). Giới hạn tối đa ${MAX_MEDIA_BYTES} bytes`,
      );
    }
    if (fileSize != null && fileSize > WARN_MEDIA_BYTES) {
      warnings.push(`File > 50MB — có thể gây giật khi tải xuống thiết bị yếu`);
    }

    if (fileType && fileUrl && fileType !== 'STREAM') {
      const ext = this.extensionOf(fileUrl);
      const allowed = EXT_BY_TYPE[fileType] || [];
      if (allowed.length && ext && !allowed.includes(ext)) {
        throw new BadRequestException(
          `Định dạng .${ext} không phù hợp với loại ${fileType}. Cho phép: ${allowed.join(', ')}`,
        );
      }
    }

    if (fileType === 'VIDEO') {
      const duration = dto.duration;
      if (duration == null || duration <= 0) {
        warnings.push(
          'VIDEO nên có duration (giây) > 0 để player chuyển cảnh đúng',
        );
      }
      const ext = fileUrl ? this.extensionOf(fileUrl) : '';
      if (ext && ext !== 'mp4' && ext !== 'webm') {
        warnings.push(
          'Khuyến nghị MP4 (H.264 + AAC, yuv420, faststart) để phát ổn định trên Android WebView',
        );
      }
    }

    return warnings;
  }

  async pagination(user: UserDto, data: PaginationDto<FilterMediaDto>) {
    const whereCon: FindOptionsWhere<MediaEntity> = {};
    if (user.companyId) {
      whereCon.companyId = user.companyId;
    }

    if (data.where?.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where?.fileType !== undefined && data.where.fileType !== '')
      whereCon.fileType = data.where.fileType;
    if ([true, false].includes(data.where?.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      skip: data.skip,
      take: data.take,
      order: { createdAt: 'DESC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({ where: { id: data.id } });
    if (!item) throw new NotFoundException('Không tìm thấy media');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateMediaDto) {
    const warnings = this.validateMediaInput(dto);

    const media = new MediaEntity();
    media.id = uuidv4();
    media.companyId = user.companyId || undefined;
    media.name = dto.name;
    media.fileUrl = dto.fileUrl;
    media.fileType = dto.fileType;
    media.fileSize = dto.fileSize;
    media.duration = dto.duration ?? 0;
    media.checksum = dto.checksum || undefined;
    media.createdBy = user.id;
    media.createdAt = new Date();

    const saved = await this.repo.save(media);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'MediaEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Tạo mới media: ${saved.name}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    if (warnings.length) {
      this.logger.warn(`Media ${saved.id}: ${warnings.join('; ')}`);
    }

    if (saved.fileType === 'VIDEO') {
      void this.videoOptimize.maybeOptimize(saved);
    }

    return { message: 'Tạo media thành công', data: saved, warnings };
  }

  async update(user: UserDto, dto: UpdateMediaDto) {
    const media = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!media) throw new NotFoundException('Không tìm thấy media');

    const oldValue = instanceToPlain(media);

    if (dto.name !== undefined) media.name = dto.name;
    if (dto.duration !== undefined) media.duration = dto.duration;
    if (dto.checksum !== undefined) media.checksum = dto.checksum;
    media.updatedBy = user.id;
    media.updatedAt = new Date();

    const saved = await this.repo.save(media);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'MediaEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật media: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(user: UserDto, data: UpdateMediaStatusDto) {
    const media = await this.repo.findOne({ where: { id: data.id } });
    if (!media) throw new NotFoundException('Không tìm thấy media');

    const oldValue = instanceToPlain(media);
    media.isDeleted = data.isDeleted;
    media.updatedBy = user.id;
    media.updatedAt = new Date();

    const saved = await this.repo.save(media);

    const statusText = data.isDeleted
      ? EActionLogEnum.DEACTIVATE.code
      : EActionLogEnum.ACTIVATE.code;

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'MediaEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `${statusText} media: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật trạng thái thành công', data: saved };
  }

  async selectBox(user: UserDto) {
    const whereCon: FindOptionsWhere<MediaEntity> = { isDeleted: false };
    if (user.companyId) {
      whereCon.companyId = user.companyId;
    }
    const list = await this.repo.find({
      where: whereCon,
      select: {
        id: true,
        name: true,
        fileUrl: true,
        fileType: true,
        duration: true,
      },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }

  async getYoutubeInfo(url: string) {
    if (!url?.trim()) {
      throw new BadRequestException('URL YouTube không được để trống');
    }
    const info = await this.youtubeService.getInfo(url.trim());
    return { message: 'Lấy thông tin YouTube thành công', data: info };
  }

  async importYoutube(user: UserDto, dto: ImportYoutubeDto) {
    if (!dto.youtubeUrl?.trim()) {
      throw new BadRequestException('URL YouTube không được để trống');
    }

    const mode = dto.mode || 'video';
    const quality = dto.quality || '720p';
    this.logger.log(`[importYoutube] Bắt đầu tải ${mode} (${quality}) từ ${dto.youtubeUrl}`);

    let dlResult: YoutubeAudioResult;
    try {
      if (mode === 'audio') {
        dlResult = await this.youtubeService.downloadAudio(dto.youtubeUrl, undefined, {
          mode: 'audio',
          quality,
          maxDurationSeconds: 1800,
        });
      } else {
        dlResult = await this.youtubeService.downloadVideo(dto.youtubeUrl, undefined, {
          mode: 'video',
          quality,
          maxDurationSeconds: 1800,
        });
      }
    } catch (err: any) {
      this.logger.error(`[importYoutube] Tải từ YouTube thất bại: ${err.message}`);
      throw new BadRequestException(
        `Không thể tải từ YouTube: ${err.message || err}`,
      );
    }

    if (!dlResult.filePath || !existsSync(dlResult.filePath)) {
      throw new InternalServerErrorException(
        'Không tìm thấy file sau khi tải về từ YouTube',
      );
    }

    try {
      let checksum = dlResult.checksum;
      let fileSize = dlResult.fileSize;
      if (!checksum || !fileSize) {
        const fileBuffer = await fsPromises.readFile(dlResult.filePath);
        checksum = checksum || createHash('sha256').update(fileBuffer).digest('hex');
        fileSize = fileSize || fileBuffer.length;
      }

      const mimeType =
        dlResult.mimeType || (mode === 'audio' ? 'audio/mpeg' : 'video/mp4');
      const uploadRes = mode === 'audio'
        ? await this.uploadFileService.uploadAudioFromFilePath(
            dlResult.filePath,
            'cms-media-youtube',
            mimeType,
          )
        : await this.uploadFileService.uploadVideoFromFilePath(
            dlResult.filePath,
            'cms-media-youtube',
            mimeType,
          );

      const media = this.repo.create({
        id: uuidv4(),
        name: dto.name?.trim() || dlResult.info.title || 'YouTube Video',
        fileUrl: uploadRes.fileUrl,
        fileType: mode === 'audio' ? 'AUDIO' : 'VIDEO',
        fileSize,
        duration: dlResult.info.durationSeconds || undefined,
        checksum,
        companyId: user.companyId || undefined,
        createdBy: user.id,
      });

      const saved = await this.repo.save(media);

      await this.actionLogService.create({
        functionId: saved.id,
        functionType: 'MediaEntity',
        actionType: EActionLogEnum.CREATE.code,
        createdByCode: user.id,
        createdByName: user.fullName || user.email,
        createdNote: `Nhập media từ YouTube: ${saved.name}`,
        newValue: instanceToPlain(saved),
      });

      return { message: 'Tải và nhập media từ YouTube thành công', data: saved };
    } finally {
      try {
        if (dlResult.filePath && existsSync(dlResult.filePath)) {
          await fsPromises.rm(dlResult.filePath, { force: true });
        }
      } catch (cleanupErr) {
        this.logger.warn(
          `Không thể xóa file tạm ${dlResult.filePath}: ${cleanupErr}`,
        );
      }
    }
  }
}

