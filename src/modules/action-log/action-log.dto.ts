import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class ActionLogCreateDto {
  @ApiProperty({ description: 'Mã người dùng thực hiện hành động' })
  @IsNotEmpty()
  @IsString()
  createdByCode: string;

  @ApiProperty({ description: 'Tên người dùng thực hiện hành động' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(250)
  createdByName: string;

  @ApiPropertyOptional({ description: 'Ghi chú bổ sung về hành động' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  createdNote?: string;

  @ApiPropertyOptional({
    description: 'Loại hành động (VD: CREATE, UPDATE, DELETE)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  actionType?: string;

  @ApiProperty({ description: 'ID thực thể bị tác động (UUID)' })
  @IsNotEmpty()
  @IsUUID()
  functionId: string;

  @ApiProperty({ description: 'Tên bảng / loại thực thể bị tác động' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(36)
  functionType: string;

  @ApiPropertyOptional({ description: 'Giá trị cũ (JSON)' })
  @IsOptional()
  @IsObject()
  oldValue?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Giá trị mới (JSON)' })
  @IsOptional()
  @IsObject()
  newValue?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Địa chỉ IP của người dùng' })
  @IsOptional()
  @IsString()
  @MaxLength(45)
  ipAddress?: string;

  @ApiPropertyOptional({ description: 'Mô tả chi tiết hành động' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class ActionLogFilterDto {
  @ApiPropertyOptional({
    description: 'ID thực thể bị tác động (UUID), bỏ trống để xem toàn hệ thống',
  })
  @IsOptional()
  @IsUUID()
  functionId?: string;

  @ApiPropertyOptional({ description: 'Tên bảng / loại thực thể bị tác động' })
  @IsOptional()
  @IsString()
  functionType?: string;

  @ApiPropertyOptional({ description: 'Loại hành động' })
  @IsOptional()
  @IsString()
  actionType?: string;

  @ApiPropertyOptional({ description: 'Tên người thực hiện hành động' })
  @IsOptional()
  @IsString()
  createdByName?: string;

  @ApiPropertyOptional({ description: 'Tìm trong mô tả hành động' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Từ ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  fromDate?: string;

  @ApiPropertyOptional({ description: 'Đến ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  toDate?: string;
}
