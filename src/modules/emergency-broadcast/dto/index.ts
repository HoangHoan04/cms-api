import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { ETargetTypeEnum } from '~/common/enums';

export class CreateEmergencyBroadcastDto {
  @ApiProperty({ description: 'ID Media (hình ảnh hoặc video khẩn cấp)' })
  @IsNotEmpty()
  @IsUUID()
  mediaId: string;

  @ApiProperty({
    description: 'Phạm vi phân phối khẩn cấp',
    enum: ETargetTypeEnum,
  })
  @IsNotEmpty()
  @IsEnum(ETargetTypeEnum)
  targetType: string;

  @ApiProperty({
    description: 'ID thiết bị đích (nếu targetType=DEVICE)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  deviceId?: string;

  @ApiProperty({
    description: 'ID chi nhánh đích (nếu targetType=BRANCH)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({
    description: 'ID nhóm thiết bị đích (nếu targetType=DEVICE_GROUP)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  deviceGroupId?: string;

  @ApiProperty({
    description: 'Nội dung thông báo dạng văn bản chạy đè lên',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  message?: string;

  @ApiProperty({ description: 'Thời điểm bắt đầu phát (ISO 8601)' })
  @IsNotEmpty()
  @IsDateString()
  startsAt: string;

  @ApiProperty({ description: 'Thời điểm kết thúc phát (ISO 8601)' })
  @IsNotEmpty()
  @IsDateString()
  expiresAt: string;

  @ApiProperty({ description: 'Trạng thái hoạt động', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateEmergencyBroadcastDto extends PartialType(
  CreateEmergencyBroadcastDto,
) {
  @ApiProperty({ description: 'ID thông báo khẩn cấp' })
  @IsNotEmpty()
  @IsUUID()
  id: string;
}

export class FilterEmergencyBroadcastDto {
  @ApiProperty({ description: 'Từ khóa tìm kiếm (theo tin nhắn)', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: 'Trạng thái hoạt động', required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}
