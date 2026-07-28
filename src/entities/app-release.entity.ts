import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index } from 'typeorm';
import { EAppArchEnum, EAppPlatformEnum } from '~/common/enums';
import { BaseEntity } from './base.entity';

@Entity('app_releases')
@Index(['platform', 'arch', 'isActive'])
export class AppReleaseEntity extends BaseEntity {
  @ApiProperty({ description: 'Nền tảng cài đặt', enum: EAppPlatformEnum })
  @Column({ type: 'varchar', length: 50, nullable: false, name: 'platform' })
  platform: string;

  @ApiProperty({ description: 'Kiến trúc CPU', enum: EAppArchEnum })
  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
    default: EAppArchEnum.X64.code,
    name: 'arch',
  })
  arch: string;

  // Không dùng tên `version` vì BaseEntity đã chiếm cột đó cho version bản ghi.
  @ApiProperty({ description: 'Phiên bản ứng dụng, VD: 1.2.0' })
  @Column({ type: 'varchar', length: 50, nullable: false, name: 'appVersion' })
  appVersion: string;

  @ApiProperty({ description: 'Mã phiên bản tăng dần, dùng cho Android' })
  @Column({ type: 'int', default: 0, name: 'versionCode' })
  versionCode: number;

  @ApiProperty({ description: 'Tên file cài đặt, cũng là tên trên URL tải' })
  @Column({ type: 'varchar', length: 255, nullable: false, name: 'fileName' })
  fileName: string;

  @ApiProperty({ description: 'URL tải trực tiếp nếu file nằm trên CDN' })
  @Column({ type: 'text', nullable: true, name: 'fileUrl' })
  fileUrl?: string;

  @ApiProperty({
    description: 'Đường dẫn tương đối trong thư mục lưu trữ của server',
  })
  @Column({ type: 'text', nullable: true, name: 'storagePath' })
  storagePath?: string;

  @ApiProperty({ description: 'Dung lượng file tính bằng bytes' })
  @Column({ type: 'bigint', nullable: false, default: 0, name: 'fileSize' })
  fileSize: number;

  @ApiProperty({ description: 'SHA-512 dạng base64 để electron-updater đối chiếu' })
  @Column({ type: 'text', nullable: true, name: 'sha512' })
  sha512?: string;

  @ApiProperty({ description: 'Mô tả thay đổi của bản phát hành' })
  @Column({ type: 'text', nullable: true, name: 'releaseNotes' })
  releaseNotes?: string;

  @ApiProperty({ description: 'Bắt buộc cập nhật ngay?' })
  @Column({ type: 'boolean', default: false, name: 'isMandatory' })
  isMandatory: boolean;

  @ApiProperty({ description: 'Đang phát hành cho thiết bị tải?' })
  @Column({ type: 'boolean', default: true, name: 'isActive' })
  isActive: boolean;

  @ApiProperty({ description: 'Thời điểm phát hành' })
  @Column({ type: 'timestamptz', nullable: true, name: 'releasedAt' })
  releasedAt?: Date;
}
