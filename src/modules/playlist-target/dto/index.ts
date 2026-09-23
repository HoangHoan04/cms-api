import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ERecurrenceTypeEnum, ETargetTypeEnum } from '~/common/enums';

const TARGET_TYPES = [
  ETargetTypeEnum.DEVICE.code,
  ETargetTypeEnum.BRANCH.code,
  ETargetTypeEnum.DEVICE_GROUP.code,
] as const;

const RECURRENCE_TYPES = Object.values(ERecurrenceTypeEnum).map((r) => r.code);

export class CreatePlaylistTargetDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;

  @ApiProperty({ description: 'ID khung giờ phát', required: false })
  @IsOptional()
  @IsUUID()
  timeSlotId?: string;

  @ApiProperty({ description: 'Loại mục tiêu', enum: TARGET_TYPES })
  @IsNotEmpty()
  @IsIn(TARGET_TYPES)
  targetType: string;

  @ApiProperty({
    description: 'ID thiết bị (bắt buộc khi targetType=DEVICE)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  deviceId?: string;

  @ApiProperty({
    description: 'ID chi nhánh (bắt buộc khi targetType=BRANCH)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({
    description: 'ID nhóm thiết bị (bắt buộc khi targetType=DEVICE_GROUP)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  deviceGroupId?: string;

  @ApiProperty({
    description: 'ID đối tượng đích chung (thiết bị / chi nhánh / nhóm thiết bị)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  targetRefId?: string;

  @ApiProperty({ description: 'Ngày bắt đầu hiệu lực (ISO 8601)' })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'Ngày kết thúc hiệu lực (ISO 8601)' })
  @IsNotEmpty()
  @IsDateString()
  endDate: string;

  @ApiProperty({
    description: 'Kiểu lặp lại',
    enum: RECURRENCE_TYPES,
    default: ERecurrenceTypeEnum.NONE.code,
  })
  @IsOptional()
  @IsIn(RECURRENCE_TYPES)
  recurrenceType?: string;

  @ApiProperty({ description: 'Khoảng lặp (VD: mỗi 2 tuần)', required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  recurrenceInterval?: number;

  @ApiProperty({
    description: 'Các thứ trong tuần khi WEEKLY, VD "T2,T3,T4,T5,T6,T7,CN" hoặc ["T2", "T3"]',
    required: false,
  })
  @IsOptional()
  recurrenceDaysOfWeek?: string | string[];

  @ApiProperty({ description: 'Ngày kết thúc lặp lại', required: false })
  @IsOptional()
  @IsDateString()
  recurrenceEndDate?: string;

  @ApiProperty({
    description: 'Độ ưu tiên (số cao hơn = ưu tiên hơn)',
    default: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  priority?: number;

  @ApiProperty({ description: 'Tên sự kiện', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  eventName?: string;
}

export class UpdatePlaylistTargetDto extends PartialType(
  CreatePlaylistTargetDto,
) {
  @ApiProperty({ description: 'ID playlist target' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class ListPlaylistTargetDto {
  @ApiProperty({ description: 'ID playlist', required: false })
  @IsUUID()
  @IsOptional()
  playlistId?: string;

  @ApiProperty({ description: 'ID thiết bị', required: false })
  @IsUUID()
  @IsOptional()
  deviceId?: string;

  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiProperty({ description: 'ID nhóm thiết bị', required: false })
  @IsUUID()
  @IsOptional()
  deviceGroupId?: string;
}

export class TogglePlaylistTargetStatusDto {
  @ApiProperty({ description: 'ID playlist target' })
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Trạng thái kích hoạt' })
  @IsBoolean()
  isActive: boolean;
}
