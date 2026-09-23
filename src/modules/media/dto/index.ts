import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Min,
} from 'class-validator';
import { IdDto } from '~/dto';

const FILE_TYPES = ['VIDEO', 'IMAGE', 'HTML5', 'STREAM', 'AUDIO'] as const;

export class CreateMediaDto {
  @ApiProperty({ description: 'Tên hiển thị file media' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Đường dẫn file trên CDN/Storage (Cloudinary)' })
  @IsNotEmpty()
  @IsString()
  fileUrl: string;

  @ApiProperty({
    description: 'Loại file',
    enum: FILE_TYPES,
  })
  @IsNotEmpty()
  @IsIn(FILE_TYPES)
  fileType: string;

  @ApiProperty({ description: 'Dung lượng file tính bằng bytes' })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  fileSize: number;

  @ApiProperty({ description: 'Thời lượng video/audio (giây)', required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  duration?: number;

  @ApiProperty({ description: 'Mã SHA-256 kiểm tra toàn vẹn', required: false })
  @IsOptional()
  @IsString()
  checksum?: string;
}

export class UpdateMediaDto extends PartialType(CreateMediaDto) {
  @ApiProperty({ description: 'ID media' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterMediaDto {
  @ApiProperty({ description: 'Tên file', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Loại file', required: false })
  @IsOptional()
  @IsString()
  fileType?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class UpdateMediaStatusDto extends IdDto {
  @ApiProperty({ description: 'Trạng thái isDeleted' })
  @IsBoolean()
  isDeleted: boolean;
}

export class GetYoutubeInfoDto {
  @ApiProperty({ description: 'URL YouTube' })
  @IsNotEmpty()
  @IsString()
  url: string;
}

export class ImportYoutubeDto {
  @ApiProperty({ description: 'URL YouTube' })
  @IsNotEmpty()
  @IsString()
  youtubeUrl: string;

  @ApiProperty({
    description: 'Chế độ tải: video hoặc audio',
    enum: ['video', 'audio'],
    default: 'video',
    required: false,
  })
  @IsOptional()
  @IsIn(['video', 'audio'])
  mode?: 'video' | 'audio';

  @ApiProperty({
    description: 'Chất lượng tải (720p hoặc 1080p)',
    enum: ['720p', '1080p', 'best'],
    default: '720p',
    required: false,
  })
  @IsOptional()
  @IsIn(['720p', '1080p', 'best'])
  quality?: '720p' | '1080p' | 'best';

  @ApiProperty({ description: 'Tên hiển thị tùy chọn', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

