import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { IdDto } from '~/dto';

export class CreateDeviceDto {
  @ApiProperty({ description: 'ID chi nhánh (khóa ngoại)' })
  @IsNotEmpty()
  @IsUUID()
  branchId: string;

  @ApiProperty({ description: 'ID nhóm thiết bị', required: false })
  @IsOptional()
  @IsUUID()
  groupId?: string;

  @ApiProperty({ description: 'Tên hiển thị thiết bị' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Mã định danh phần cứng duy nhất' })
  @IsNotEmpty()
  @IsString()
  deviceCode: string;

  @ApiProperty({ description: 'Hệ điều hành Player', required: false })
  @IsOptional()
  @IsString()
  osType?: string;

  @ApiProperty({ description: 'Phiên bản app Player', required: false })
  @IsOptional()
  @IsString()
  appVersion?: string;

  @ApiProperty({ description: 'Địa chỉ IP', required: false })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiProperty({ description: 'Độ phân giải màn hình', required: false })
  @IsOptional()
  @IsString()
  screenResolution?: string;

  @ApiProperty({ description: 'Chiều hiển thị', required: false })
  @IsOptional()
  @IsString()
  orientation?: string;
}

export class UpdateDeviceDto extends PartialType(CreateDeviceDto) {
  @ApiProperty({ description: 'ID thiết bị' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterDeviceDto {
  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({ description: 'ID nhóm thiết bị', required: false })
  @IsOptional()
  @IsUUID()
  groupId?: string;

  @ApiProperty({ description: 'Tên thiết bị', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Mã định danh thiết bị', required: false })
  @IsOptional()
  @IsString()
  deviceCode?: string;

  @ApiProperty({ description: 'Trạng thái thiết bị', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: 'Hệ điều hành', required: false })
  @IsOptional()
  @IsString()
  osType?: string;

  @ApiProperty({ description: 'Địa chỉ IP', required: false })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class SelectDeviceDto {
  @ApiProperty({ description: 'ID thiết bị', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Tên thiết bị', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Mã định danh thiết bị', required: false })
  @IsOptional()
  @IsString()
  deviceCode?: string;
}

export class UpdateDeviceStatusDto extends IdDto {
  @ApiProperty({
    description: 'true: vô hiệu hóa (deactivate), false: kích hoạt (activate)',
  })
  @IsBoolean()
  isDeleted: boolean;
}
