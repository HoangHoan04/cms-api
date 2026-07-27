import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

const TARGET_TYPES = ['DEVICE', 'BRANCH', 'DEVICE_GROUP'] as const;
const APPROVAL_STATUSES = ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED'] as const;

export class CreatePlaylistDto {
  @ApiProperty({ description: 'Tên playlist' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'ID layout áp dụng' })
  @IsNotEmpty()
  @IsUUID()
  layoutId: string;
}

export class UpdatePlaylistDto extends PartialType(CreatePlaylistDto) {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterPlaylistDto {
  @ApiProperty({ description: 'Tên playlist', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Trạng thái duyệt', required: false })
  @IsOptional()
  @IsString()
  approvalStatus?: string;

  @ApiProperty({ description: 'ID layout', required: false })
  @IsOptional()
  @IsUUID()
  layoutId?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class RejectPlaylistDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Lý do từ chối', required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class AddPlaylistItemDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;

  @ApiProperty({ description: 'ID media' })
  @IsUUID()
  @IsNotEmpty()
  mediaId: string;

  @ApiProperty({ description: 'ID zone trong layout' })
  @IsNotEmpty()
  @IsString()
  zoneId: string;

  @ApiProperty({ description: 'Thứ tự phát' })
  @IsNumber()
  @Min(0)
  sortOrder: number;

  @ApiProperty({ description: 'Thời gian hiển thị (giây)', default: 10 })
  @IsNumber()
  @Min(1)
  displayDuration: number;
}

export class UpdatePlaylistItemDto extends PartialType(AddPlaylistItemDto) {
  @ApiProperty({ description: 'ID playlist item' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class ReorderItemDto {
  @ApiProperty({ description: 'ID playlist item' })
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Thứ tự mới' })
  @IsNumber()
  @Min(0)
  sortOrder: number;
}

export class ReorderPlaylistItemsDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;

  @ApiProperty({ description: 'Danh sách thứ tự mới', type: [ReorderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReorderItemDto)
  items: ReorderItemDto[];
}

export class CreatePlaylistTargetDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;

  @ApiProperty({ description: 'Loại mục tiêu', enum: TARGET_TYPES })
  @IsNotEmpty()
  @IsIn(TARGET_TYPES)
  targetType: string;

  @ApiProperty({
    description: 'ID thiết bị (nếu targetType=DEVICE)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  deviceId?: string;

  @ApiProperty({
    description: 'ID chi nhánh (nếu targetType=BRANCH)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({
    description: 'ID nhóm thiết bị (nếu targetType=DEVICE_GROUP)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  deviceGroupId?: string;

  @ApiProperty({ description: 'Ngày bắt đầu (YYYY-MM-DD)' })
  @IsNotEmpty()
  @IsString()
  startDate: string;

  @ApiProperty({ description: 'Ngày kết thúc (YYYY-MM-DD)' })
  @IsNotEmpty()
  @IsString()
  endDate: string;

  @ApiProperty({ description: 'Giờ bắt đầu (HH:mm:ss)', default: '00:00:00' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiProperty({ description: 'Giờ kết thúc (HH:mm:ss)', default: '23:59:59' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiProperty({ description: 'Các ngày lặp lại trong tuần (VD: "1,2,3,4,5")' })
  @IsNotEmpty()
  @IsString()
  repeatDays: string;

  @ApiProperty({
    description: 'Độ ưu tiên (số cao hơn = ưu tiên hơn)',
    default: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  priority?: number;

  @ApiProperty({ description: 'Trạng thái kích hoạt', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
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
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;
}
