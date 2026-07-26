import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class BaseDto<T, T1> {
  t: T;
  t1: T1;
}

export class UpdateStatusDto {
  @ApiProperty({ description: 'Entity ID' })
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'status code' })
  @IsNotEmpty()
  status: string;

  @ApiProperty({ description: 'Lý do từ chối' })
  @IsOptional()
  rejectReason: string;
}

export class EntityActionDto {
  isCanEdit?: boolean;
  isCanDelete?: boolean;
  isCanView?: boolean;
  isCanCreate?: boolean;
  isCanDeActive?: boolean;
  isCanActive?: boolean;
  isCanAssign?: boolean;
}

export class StatusDto {
  statusName?: string;
  statusCode?: string;
  statusColor?: string;
  statusTextColor?: string;
}

export class FileDto {
  @ApiProperty({ description: 'Image file name' })
  @IsNotEmpty()
  fileName: string;
  @ApiProperty({ description: 'Image file url' })
  @IsNotEmpty()
  fileUrl: string;
  @ApiPropertyOptional({
    description: 'Tải ảnh chất lượng cao hay không',
    default: false,
  })
  isHD?: boolean;
}
