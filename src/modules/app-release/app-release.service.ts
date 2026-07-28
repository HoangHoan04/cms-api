import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { createHash } from 'crypto';
import type { Response } from 'express';
import { createReadStream } from 'fs';
import { stat, unlink } from 'fs/promises';
import * as path from 'path';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  APP_PLATFORM_SLUG,
  EActionLogEnum,
  EAppArchEnum,
  EAppPlatformEnum,
} from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { AppReleaseEntity } from '~/entities';
import { AppReleaseRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CheckAppUpdateDto,
  CreateAppReleaseDto,
  FilterAppReleaseDto,
  UpdateAppReleaseDto,
} from './dto';

/** Thư mục chứa file cài đặt do admin upload lên. */
export const APP_RELEASE_DIR =
  process.env.APP_RELEASE_DIR || path.join(process.cwd(), 'storage', 'app-releases');

/**
 * So sánh phiên bản kiểu semver rút gọn: chỉ nhìn phần số, bỏ qua hậu tố
 * pre-release. Trả về số dương khi a mới hơn b.
 */
export function compareVersion(a?: string, b?: string): number {
  const parse = (v?: string) =>
    (v || '0')
      .split('-')[0]
      .split('.')
      .map((p) => Number.parseInt(p, 10) || 0);

  const left = parse(a);
  const right = parse(b);
  const length = Math.max(left.length, right.length);

  for (let i = 0; i < length; i++) {
    const diff = (left[i] || 0) - (right[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Mỗi hệ điều hành gọi kiến trúc một kiểu (arm64-v8a, aarch64, amd64...) nên
 * quy về đúng mã đang lưu trong bảng release trước khi tra cứu.
 */
export function normalizeArch(arch?: string): string | undefined {
  if (!arch) return undefined;
  const value = arch.trim().toLowerCase();
  if (['x64', 'x86_64', 'amd64', 'x86-64'].includes(value)) {
    return EAppArchEnum.X64.code;
  }
  if (['arm64', 'arm64-v8a', 'aarch64'].includes(value)) {
    return EAppArchEnum.ARM64.code;
  }
  if (['armeabi-v7a', 'armv7l', 'armv7', 'arm'].includes(value)) {
    return EAppArchEnum.ARMEABI_V7A.code;
  }
  if (value === EAppArchEnum.UNIVERSAL.code) return EAppArchEnum.UNIVERSAL.code;
  return undefined;
}

export function sanitizeFileName(name: string): string {
  const base = path.basename(name || '').trim();
  // electron-updater ghép tên file vào URL nên khoảng trắng và ký tự lạ dễ hỏng
  const safe = base.replace(/[^A-Za-z0-9._-]/g, '-').replace(/-+/g, '-');
  return safe || `release-${Date.now()}.bin`;
}

@Injectable()
export class AppReleaseService {
  constructor(
    private readonly repo: AppReleaseRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  // ----------------------------------------------------------------- admin

  async pagination(data: PaginationDto<FilterAppReleaseDto>) {
    const where: FindOptionsWhere<AppReleaseEntity> = {};
    const filter = data.where || ({} as FilterAppReleaseDto);

    if (filter.platform) where.platform = filter.platform;
    if (filter.arch) where.arch = filter.arch;
    if (filter.appVersion) where.appVersion = ILike(`%${filter.appVersion}%`);
    if ([true, false].includes(filter.isActive)) where.isActive = filter.isActive;
    where.isDeleted = [true, false].includes(filter.isDeleted)
      ? filter.isDeleted
      : false;

    const [list, total] = await this.repo.findAndCount({
      where,
      skip: data.skip,
      take: data.take,
      order: { createdAt: 'DESC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({ where: { id: data.id } });
    if (!item) throw new NotFoundException('Không tìm thấy bản phát hành');
    return { message: 'Thành công', data: item };
  }

  async create(
    dto: CreateAppReleaseDto,
    user: UserDto,
    file?: Express.Multer.File,
  ) {
    if (!file && !dto.fileUrl) {
      throw new BadRequestException(
        'Phải upload file cài đặt hoặc khai báo fileUrl trên CDN',
      );
    }

    const entity = new AppReleaseEntity();
    entity.id = uuidv4();
    entity.platform = dto.platform;
    entity.arch = dto.arch || this.defaultArch(dto.platform);
    entity.appVersion = dto.appVersion;
    entity.versionCode = dto.versionCode ?? 0;
    entity.releaseNotes = dto.releaseNotes;
    entity.isMandatory = dto.isMandatory ?? false;
    entity.isActive = dto.isActive ?? true;
    entity.releasedAt = new Date();
    entity.createdBy = user.id;
    entity.createdAt = new Date();

    if (file) {
      await this.attachUploadedFile(entity, file);
    } else {
      entity.fileUrl = dto.fileUrl;
      entity.fileName =
        sanitizeFileName(dto.fileName || '') ||
        sanitizeFileName(dto.fileUrl.split('/').pop() || '');
      entity.fileSize = dto.fileSize ?? 0;
      entity.sha512 = dto.sha512;
    }

    const saved = await this.repo.save(entity);
    await this.writeLog(
      user,
      saved,
      EActionLogEnum.CREATE.code,
      `Nhân viên ${user.fullName} tạo bản phát hành ${saved.platform} ${saved.appVersion}`,
      null,
    );

    return { message: 'Tạo bản phát hành thành công', data: saved };
  }

  async update(
    dto: UpdateAppReleaseDto,
    user: UserDto,
    file?: Express.Multer.File,
  ) {
    const entity = await this.repo.findOne({ where: { id: dto.id } });
    if (!entity) throw new NotFoundException('Không tìm thấy bản phát hành');

    const oldValue = instanceToPlain(entity);
    const oldStoragePath = entity.storagePath;

    if (dto.platform !== undefined) entity.platform = dto.platform;
    if (dto.arch !== undefined) entity.arch = dto.arch;
    if (dto.appVersion !== undefined) entity.appVersion = dto.appVersion;
    if (dto.versionCode !== undefined) entity.versionCode = dto.versionCode;
    if (dto.releaseNotes !== undefined) entity.releaseNotes = dto.releaseNotes;
    if (dto.isMandatory !== undefined) entity.isMandatory = dto.isMandatory;
    if (dto.isActive !== undefined) entity.isActive = dto.isActive;

    if (file) {
      await this.attachUploadedFile(entity, file);
    } else if (dto.fileUrl !== undefined) {
      entity.fileUrl = dto.fileUrl;
      entity.storagePath = null;
      if (dto.fileName) entity.fileName = sanitizeFileName(dto.fileName);
      if (dto.fileSize !== undefined) entity.fileSize = dto.fileSize;
      if (dto.sha512 !== undefined) entity.sha512 = dto.sha512;
    }

    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);

    if (file && oldStoragePath && oldStoragePath !== saved.storagePath) {
      await this.removeStoredFile(oldStoragePath);
    }

    await this.writeLog(
      user,
      saved,
      EActionLogEnum.UPDATE.code,
      `Nhân viên ${user.fullName} cập nhật bản phát hành ${saved.platform} ${saved.appVersion}`,
      oldValue,
    );

    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const entity = await this.repo.findOne({ where: { id: data.id } });
    if (!entity) throw new NotFoundException('Không tìm thấy bản phát hành');

    const oldValue = instanceToPlain(entity);
    const isActivate = !entity.isActive;

    entity.isActive = isActivate;
    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);
    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.code
      : EActionLogEnum.DEACTIVATE.code;

    await this.writeLog(
      user,
      saved,
      EActionLogEnum.UPDATE.code,
      `Nhân viên ${user.fullName} ${statusText} bản phát hành ${saved.platform} ${saved.appVersion}`,
      oldValue,
    );

    return {
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} thành công`,
      data: saved,
    };
  }

  async remove(data: IdDto, user: UserDto) {
    const entity = await this.repo.findOne({ where: { id: data.id } });
    if (!entity) throw new NotFoundException('Không tìm thấy bản phát hành');

    const oldValue = instanceToPlain(entity);
    entity.isDeleted = true;
    entity.isActive = false;
    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);
    await this.writeLog(
      user,
      saved,
      EActionLogEnum.DELETE.code,
      `Nhân viên ${user.fullName} xóa bản phát hành ${saved.platform} ${saved.appVersion}`,
      oldValue,
    );

    return { message: 'Xóa bản phát hành thành công', data: saved };
  }

  // ---------------------------------------------------------------- player

  async checkUpdate(dto: CheckAppUpdateDto, baseUrl: string) {
    const latest = await this.findLatest(dto.platform, normalizeArch(dto.arch));
    if (!latest) return { hasUpdate: false };

    const newer =
      dto.platform === EAppPlatformEnum.ANDROID.code && latest.versionCode > 0
        ? latest.versionCode > (dto.versionCode ?? 0) ||
          compareVersion(latest.appVersion, dto.version) > 0
        : compareVersion(latest.appVersion, dto.version) > 0;

    if (!newer) return { hasUpdate: false, version: latest.appVersion };

    return {
      hasUpdate: true,
      version: latest.appVersion,
      versionCode: latest.versionCode,
      url: this.buildDownloadUrl(baseUrl, latest),
      sha512: latest.sha512,
      size: Number(latest.fileSize) || 0,
      mandatory: latest.isMandatory,
      notes: latest.releaseNotes,
    };
  }

  /**
   * Một route duy nhất phục vụ cả file kênh cập nhật (latest*.yml) lẫn file cài
   * đặt, vì electron-updater ghép cả hai vào cùng thư mục trên feed URL.
   */
  async serveUpdateFile(
    platformSlug: string,
    fileName: string,
    baseUrl: string,
    res: Response,
  ): Promise<void> {
    const platform = APP_PLATFORM_SLUG[(platformSlug || '').toLowerCase()];
    if (!platform) throw new NotFoundException('Nền tảng không hợp lệ');

    if (/\.yml$/i.test(fileName)) {
      const yaml = await this.buildChannelYaml(platform, fileName);
      res.setHeader('Content-Type', 'text/yaml; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(yaml);
      return;
    }

    const safeName = sanitizeFileName(fileName);
    const release = await this.repo.findOne({
      where: { platform, fileName: safeName, isDeleted: false },
      order: { createdAt: 'DESC' },
    });
    if (!release) throw new NotFoundException('Không tìm thấy file cài đặt');

    if (release.storagePath) {
      const absolute = this.resolveStoragePath(release.storagePath);
      try {
        await stat(absolute);
      } catch {
        throw new NotFoundException('File cài đặt không còn trên máy chủ');
      }
      // sendFile của Express đã lo Range/ETag nên trình cập nhật resume được
      res.sendFile(absolute);
      return;
    }

    if (release.fileUrl) {
      res.redirect(302, release.fileUrl);
      return;
    }

    throw new NotFoundException('Bản phát hành chưa gắn file cài đặt');
  }

  // --------------------------------------------------------------- private

  private defaultArch(platform: string): string {
    return platform === EAppPlatformEnum.ANDROID.code
      ? EAppArchEnum.UNIVERSAL.code
      : EAppArchEnum.X64.code;
  }

  private async findLatest(
    platform: string,
    arch?: string,
  ): Promise<AppReleaseEntity | null> {
    const where: FindOptionsWhere<AppReleaseEntity> = {
      platform,
      isActive: true,
      isDeleted: false,
    };
    if (arch) where.arch = arch;

    const list = await this.repo.find({ where, order: { createdAt: 'DESC' } });
    if (!list.length && arch) {
      // Bản universal dùng chung cho mọi kiến trúc khi không có bản riêng
      return this.findLatest(platform, undefined);
    }

    return (
      list.sort(
        (a, b) =>
          compareVersion(b.appVersion, a.appVersion) ||
          b.versionCode - a.versionCode,
      )[0] || null
    );
  }

  /** Kênh cập nhật của electron-updater đặt kiến trúc ngay trong tên file. */
  private async buildChannelYaml(
    platform: string,
    fileName: string,
  ): Promise<string> {
    const arch = /arm64/i.test(fileName)
      ? EAppArchEnum.ARM64.code
      : EAppArchEnum.X64.code;

    const release = await this.findLatest(platform, arch);
    if (!release) throw new NotFoundException('Chưa có bản phát hành nào');
    if (!release.sha512) {
      throw new NotFoundException('Bản phát hành thiếu mã sha512 để đối chiếu');
    }

    const size = Number(release.fileSize) || 0;
    const releaseDate = (release.releasedAt || release.createdAt).toISOString();

    return [
      `version: ${release.appVersion}`,
      'files:',
      `  - url: ${release.fileName}`,
      `    sha512: ${release.sha512}`,
      `    size: ${size}`,
      `path: ${release.fileName}`,
      `sha512: ${release.sha512}`,
      `releaseDate: '${releaseDate}'`,
      '',
    ].join('\n');
  }

  private buildDownloadUrl(baseUrl: string, release: AppReleaseEntity): string {
    const slug = release.platform.toLowerCase();
    return `${baseUrl.replace(/\/+$/, '')}/player/app-update/${slug}/${release.fileName}`;
  }

  private resolveStoragePath(relative: string): string {
    const absolute = path.resolve(APP_RELEASE_DIR, relative);
    if (!absolute.startsWith(path.resolve(APP_RELEASE_DIR))) {
      throw new BadRequestException('Đường dẫn file không hợp lệ');
    }
    return absolute;
  }

  private async attachUploadedFile(
    entity: AppReleaseEntity,
    file: Express.Multer.File,
  ): Promise<void> {
    const absolute = file.path;
    const relative = path
      .relative(APP_RELEASE_DIR, absolute)
      .split(path.sep)
      .join('/');

    entity.fileName = path.basename(absolute);
    entity.storagePath = relative;
    entity.fileUrl = null;
    entity.fileSize = file.size;
    entity.sha512 = await this.hashFile(absolute);
  }

  /** electron-updater đối chiếu sha512 dạng base64, không phải hex. */
  private hashFile(absolutePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = createHash('sha512');
      const stream = createReadStream(absolutePath);
      stream.on('error', reject);
      stream.on('data', (chunk) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('base64')));
    });
  }

  private async removeStoredFile(relative: string): Promise<void> {
    try {
      await unlink(this.resolveStoragePath(relative));
    } catch {
      // File có thể đã bị xóa tay, không cần chặn luồng cập nhật vì việc này
    }
  }

  private async writeLog(
    user: UserDto,
    entity: AppReleaseEntity,
    actionType: string,
    note: string,
    oldValue: Record<string, any> | null,
  ): Promise<void> {
    const dto: ActionLogCreateDto = {
      functionId: entity.id,
      functionType: 'AppReleaseEntity',
      actionType,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: note,
      oldValue,
      newValue: instanceToPlain(entity),
    };
    await this.actionLogService.create(dto);
  }
}
