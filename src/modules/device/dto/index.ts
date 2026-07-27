import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsIn,
  IsJSON,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  ECommandStatusEnum,
  EDeviceStatusEnum,
  EPopStatusEnum,
  ESyncStatusEnum,
} from '~/common/enums';
import { IdDto, PaginationDto } from '~/dto';

export class RequestPairingCodeDto {
  @ApiProperty({ description: 'Mã gợi ý thiết bị (tạm)', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  deviceHintCode?: string;
}

export class PairDeviceDto {
  @ApiProperty({ description: 'Mã pairing 6 chữ số hiển thị trên Player' })
  @IsNotEmpty()
  @IsString()
  @MinLength(4)
  @MaxLength(10)
  code: string;

  @ApiProperty({ description: 'ID chi nhánh gán cho thiết bị' })
  @IsNotEmpty()
  @IsUUID()
  branchId: string;

  @ApiProperty({ description: 'Tên hiển thị thiết bị' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;
}

export class HeartbeatDto {
  @ApiProperty({ description: 'Phần trăm CPU', required: false })
  @IsOptional()
  @IsNumber()
  cpuUsage?: number;

  @ApiProperty({ description: 'Phần trăm RAM', required: false })
  @IsOptional()
  @IsNumber()
  ramUsage?: number;

  @ApiProperty({ description: 'Dung lượng trống (MB)', required: false })
  @IsOptional()
  @IsNumber()
  storageFreeMb?: number;

  @ApiProperty({ description: 'Nhiệt độ (°C)', required: false })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiProperty({ description: 'Phiên bản app', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  appVersion?: string;

  @ApiProperty({ description: 'Loại mạng', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  networkType?: string;

  @ApiProperty({ description: 'Địa chỉ IP', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(45)
  ipAddress?: string;

  @ApiProperty({ description: 'Độ phân giải màn hình', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  screenResolution?: string;
}

export class AckCommandDto {
  @ApiProperty({ description: 'Trạng thái ack', enum: ECommandStatusEnum })
  @IsNotEmpty()
  @IsIn([ECommandStatusEnum.ACKED.code, ECommandStatusEnum.FAILED.code])
  status: string;

  @ApiProperty({ description: 'Lý do lỗi nếu thất bại', required: false })
  @IsOptional()
  @IsString()
  failedReason?: string;
}

export class ContentSyncReportDto {
  @ApiProperty({ description: 'ID media' })
  @IsNotEmpty()
  @IsUUID()
  mediaId: string;

  @ApiProperty({ description: 'Trạng thái đồng bộ', enum: ESyncStatusEnum })
  @IsNotEmpty()
  @IsIn(Object.values(ESyncStatusEnum).map((e) => e.code))
  status: string;

  @ApiProperty({ description: 'Checksum local', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  localChecksum?: string;

  @ApiProperty({ description: 'Lý do lỗi nếu thất bại', required: false })
  @IsOptional()
  @IsString()
  failedReason?: string;
}

export class ProofOfPlayDto {
  @ApiProperty({ description: 'ID media đã phát' })
  @IsNotEmpty()
  @IsUUID()
  mediaId: string;

  @ApiProperty({ description: 'ID playlist (nếu có)', required: false })
  @IsOptional()
  @IsUUID()
  playlistId?: string;

  @ApiProperty({ description: 'Thời điểm phát' })
  @IsNotEmpty()
  playedAt: Date;

  @ApiProperty({ description: 'Thời lượng phát (giây)' })
  @IsNotEmpty()
  @IsNumber()
  durationServed: number;

  @ApiProperty({ description: 'Trạng thái phát', enum: EPopStatusEnum })
  @IsNotEmpty()
  @IsIn(Object.values(EPopStatusEnum).map((e) => e.code))
  status: string;
}

export class SendCommandDto {
  @ApiProperty({ description: 'ID thiết bị nhận lệnh' })
  @IsNotEmpty()
  @IsUUID()
  deviceId: string;

  @ApiProperty({ description: 'Loại lệnh', enum: ECommandStatusEnum })
  @IsNotEmpty()
  @IsString()
  commandType: string;

  @ApiProperty({
    description: 'Payload JSON dạng chuỗi',
    required: false,
  })
  @IsOptional()
  @IsJSON()
  payloadJson?: string;
}

export class FilterDeviceDto {
  @ApiProperty({ description: 'Tên thiết bị', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Mã thiết bị', required: false })
  @IsOptional()
  @IsString()
  deviceCode?: string;

  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({ description: 'Trạng thái', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  isDeleted?: boolean;
}

export class PaginationDeviceDto extends PaginationDto<FilterDeviceDto> {}

export class DeviceStatusDto extends IdDto {
  @ApiProperty({ description: 'Trạng thái mong muốn', required: false })
  @IsOptional()
  @IsIn(Object.values(EDeviceStatusEnum).map((e) => e.code))
  status?: string;
}

export class DeviceIdParamDto extends IdDto {}

export class CommandIdParamDto extends IdDto {}

export class RefreshDeviceTokenDto {
  @ApiProperty({ description: 'Refresh token hiện tại' })
  @IsNotEmpty()
  @IsString()
  refreshToken: string;
}
