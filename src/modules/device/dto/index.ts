import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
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
  EOrientationTypeEnum,
  EOsTypeEnum,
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

  @ApiProperty({ description: 'Hệ điều hành Player', enum: EOsTypeEnum })
  @IsOptional()
  @IsIn(Object.values(EOsTypeEnum).map((e) => e.code))
  osType?: string;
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

  @ApiProperty({ description: 'Hệ điều hành Player', enum: EOsTypeEnum })
  @IsOptional()
  @IsIn(Object.values(EOsTypeEnum).map((e) => e.code))
  osType?: string;

  @ApiProperty({ description: 'Tên màn hình thực tế', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  screenName?: string;

  @ApiProperty({ description: 'Địa chỉ MAC', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  macAddress?: string;

  @ApiProperty({ description: 'Ngôn ngữ', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  language?: string;

  @ApiProperty({ description: 'Vĩ độ', required: false })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiProperty({ description: 'Kinh độ', required: false })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty({ description: 'Tổng dung lượng (MB)', required: false })
  @IsOptional()
  @IsNumber()
  storageTotalMb?: number;

  @ApiProperty({ description: 'Chiều rộng màn hình (px)', required: false })
  @IsOptional()
  @IsNumber()
  screenWidth?: number;

  @ApiProperty({ description: 'Chiều cao màn hình (px)', required: false })
  @IsOptional()
  @IsNumber()
  screenHeight?: number;

  @ApiProperty({ description: 'Hướng hiển thị', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  orientation?: string;

  @ApiProperty({ description: 'Phiên bản hệ điều hành', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  osVersion?: string;

  @ApiProperty({ description: 'Bộ SDK hệ điều hành', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  osSdk?: string;

  @ApiProperty({ description: 'Nhà sản xuất', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  manufacturer?: string;

  @ApiProperty({ description: 'Thương hiệu', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  brand?: string;

  @ApiProperty({ description: 'Model thiết bị', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  model?: string;

  @ApiProperty({ description: 'Múi giờ', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @ApiProperty({ description: 'Loại màn hình', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  screenType?: string;

  @ApiProperty({ description: 'Thiết bị di động', required: false })
  @IsOptional()
  @IsBoolean()
  isMobile?: boolean;

  @ApiProperty({ description: 'ID tuỳ chỉnh', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  customId?: string;

  @ApiProperty({ description: 'ID bố cục hiện tại', required: false })
  @IsOptional()
  @IsUUID()
  currentLayoutId?: string;

  @ApiProperty({ description: 'Tên bố cục hiện tại', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  currentLayoutName?: string;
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

export class UpdateDeviceDto {
  @ApiProperty({ description: 'ID thiết bị' })
  @IsNotEmpty()
  @IsUUID()
  id: string;

  @ApiProperty({ description: 'Tên thiết bị', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiProperty({ description: 'Mô tả', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Nhãn màn hình', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  screenLabel?: string;

  @ApiProperty({ description: 'Loại màn hình', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  screenType?: string;

  @ApiProperty({ description: 'Hướng hiển thị', required: false })
  @IsOptional()
  @IsIn(Object.values(EOrientationTypeEnum).map((e) => e.code))
  orientation?: string;

  @ApiProperty({ description: 'Múi giờ', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  timezone?: string;

  @ApiProperty({ description: 'Ngôn ngữ', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  language?: string;

  @ApiProperty({ description: 'Mặc định xen kẽ', required: false })
  @IsOptional()
  @IsBoolean()
  defaultInterleave?: boolean;

  @ApiProperty({ description: 'Cảnh báo qua email', required: false })
  @IsOptional()
  @IsBoolean()
  emailAlertsEnabled?: boolean;

  @ApiProperty({ description: 'Danh sách email cảnh báo', required: false })
  @IsOptional()
  @IsArray()
  alertEmails?: string[];

  @ApiProperty({ description: 'Cấu hình màn hình JSON', required: false })
  @IsOptional()
  screenConfig?: Record<string, unknown>;

  @ApiProperty({ description: 'Được hỗ trợ', required: false })
  @IsOptional()
  @IsBoolean()
  isSupported?: boolean;

  @ApiProperty({ description: 'Máy chủ từ xa', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  remoteServerUrl?: string;

  @ApiProperty({ description: 'Chia sẻ', required: false })
  @IsOptional()
  @IsBoolean()
  sharingEnabled?: boolean;

  @ApiProperty({ description: 'Giới hạn băng thông (Mbps)', required: false })
  @IsOptional()
  @IsNumber()
  bandwidthLimitMbps?: number;

  @ApiProperty({ description: 'Giấy phép thương mại', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  commercialLicenseKey?: string;

  @ApiProperty({ description: 'Chuyển CMS', required: false })
  @IsOptional()
  @IsBoolean()
  cmsTransferEnabled?: boolean;

  @ApiProperty({ description: 'Thiết bị di động', required: false })
  @IsOptional()
  @IsBoolean()
  isMobile?: boolean;

  @ApiProperty({ description: 'Ngoài trời', required: false })
  @IsOptional()
  @IsBoolean()
  isOutdoor?: boolean;

  @ApiProperty({ description: 'ID tuỳ chỉnh', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  customId?: string;

  @ApiProperty({ description: 'Chi phí mỗi lượt phát', required: false })
  @IsOptional()
  @IsNumber()
  costPerPlay?: number;

  @ApiProperty({ description: 'Số lần hiển thị mỗi lượt phát', required: false })
  @IsOptional()
  @IsNumber()
  displaysPerPlay?: number;

  @ApiProperty({ description: 'ID nhóm thiết bị', required: false })
  @IsOptional()
  @IsUUID()
  groupId?: string;
}

export class UploadScreenshotDto {
  @ApiProperty({ description: 'Ảnh base64 PNG/JPEG' })
  @IsNotEmpty()
  @IsString()
  imageBase64: string;

  @ApiProperty({ description: 'ID lệnh liên quan', required: false })
  @IsOptional()
  @IsUUID()
  commandId?: string;
}
