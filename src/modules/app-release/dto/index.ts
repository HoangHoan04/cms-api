import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { EAppArchEnum, EAppPlatformEnum } from '~/common/enums';

const PLATFORM_CODES = Object.values(EAppPlatformEnum).map((e) => e.code);
const ARCH_CODES = Object.values(EAppArchEnum).map((e) => e.code);

/** Form multipart gửi mọi thứ dưới dạng chuỗi nên phải ép kiểu thủ công. */
const toBoolean = () =>
  Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0') return false;
    return value;
  });

const toInt = () =>
  Transform(({ value }) =>
    value === undefined || value === null || value === '' ? value : Number(value),
  );

export class CreateAppReleaseDto {
  @ApiProperty({ description: 'Nền tảng', enum: PLATFORM_CODES })
  @IsNotEmpty()
  @IsString()
  @IsIn(PLATFORM_CODES)
  platform: string;

  @ApiPropertyOptional({ description: 'Kiến trúc CPU', enum: ARCH_CODES })
  @IsOptional()
  @IsString()
  @IsIn(ARCH_CODES)
  arch?: string;

  @ApiProperty({ description: 'Phiên bản ứng dụng, VD: 1.2.0' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(50)
  appVersion: string;

  @ApiPropertyOptional({ description: 'Mã phiên bản tăng dần (Android)' })
  @IsOptional()
  @toInt()
  @IsInt()
  @Min(0)
  versionCode?: number;

  @ApiPropertyOptional({
    description:
      'URL file cài đặt nếu đã có sẵn trên CDN. Bỏ trống khi upload file trực tiếp.',
  })
  @IsOptional()
  @IsString()
  fileUrl?: string;

  @ApiPropertyOptional({
    description: 'Tên file trên URL tải, bắt buộc khi dùng fileUrl ngoài',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  fileName?: string;

  @ApiPropertyOptional({
    description: 'SHA-512 base64, chỉ cần khai khi dùng fileUrl ngoài',
  })
  @IsOptional()
  @IsString()
  sha512?: string;

  @ApiPropertyOptional({ description: 'Dung lượng bytes khi dùng fileUrl ngoài' })
  @IsOptional()
  @toInt()
  @IsInt()
  @Min(0)
  fileSize?: number;

  @ApiPropertyOptional({ description: 'Mô tả thay đổi' })
  @IsOptional()
  @IsString()
  releaseNotes?: string;

  @ApiPropertyOptional({ description: 'Bắt buộc cập nhật ngay?' })
  @IsOptional()
  @toBoolean()
  @IsBoolean()
  isMandatory?: boolean;

  @ApiPropertyOptional({ description: 'Phát hành ngay cho thiết bị?' })
  @IsOptional()
  @toBoolean()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAppReleaseDto extends PartialType(CreateAppReleaseDto) {
  @ApiProperty({ description: 'ID bản phát hành' })
  @IsNotEmpty()
  @IsString()
  id: string;
}

export class FilterAppReleaseDto {
  @ApiPropertyOptional({ description: 'Nền tảng', enum: PLATFORM_CODES })
  @IsOptional()
  @IsString()
  @IsIn(PLATFORM_CODES)
  platform?: string;

  @ApiPropertyOptional({ description: 'Kiến trúc CPU', enum: ARCH_CODES })
  @IsOptional()
  @IsString()
  @IsIn(ARCH_CODES)
  arch?: string;

  @ApiPropertyOptional({ description: 'Phiên bản ứng dụng' })
  @IsOptional()
  @IsString()
  appVersion?: string;

  @ApiPropertyOptional({ description: 'Chỉ lấy bản đang phát hành' })
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Trạng thái xóa mềm' })
  @IsOptional()
  isDeleted?: boolean;
}

export class CheckAppUpdateDto {
  @ApiProperty({ description: 'Nền tảng đang chạy', enum: PLATFORM_CODES })
  @IsNotEmpty()
  @IsString()
  @IsIn(PLATFORM_CODES)
  platform: string;

  @ApiPropertyOptional({ description: 'Kiến trúc CPU', enum: ARCH_CODES })
  @IsOptional()
  @IsString()
  arch?: string;

  @ApiPropertyOptional({ description: 'Phiên bản đang cài trên thiết bị' })
  @IsOptional()
  @IsString()
  version?: string;

  @ApiPropertyOptional({ description: 'Mã phiên bản đang cài (Android)' })
  @IsOptional()
  @toInt()
  @IsInt()
  versionCode?: number;
}
