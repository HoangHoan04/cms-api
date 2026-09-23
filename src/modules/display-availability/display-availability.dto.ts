import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class DisplayAvailabilityFilterDto {
  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({ description: 'ID nhóm thiết bị', required: false })
  @IsOptional()
  @IsUUID()
  groupId?: string;

  @ApiProperty({ description: 'Trạng thái: ONLINE | OFFLINE | ERROR', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: 'Từ khóa tìm kiếm (tên hoặc mã thiết bị)', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: 'Ngày bắt đầu lọc (YYYY-MM-DD)', required: false })
  @IsOptional()
  @IsString()
  fromDate?: string;

  @ApiProperty({ description: 'Ngày kết thúc lọc (YYYY-MM-DD)', required: false })
  @IsOptional()
  @IsString()
  toDate?: string;
}

export class DeviceTimelineFilterDto {
  @ApiProperty({ description: 'Ngày bắt đầu lọc (YYYY-MM-DD)', required: false })
  @IsOptional()
  @IsString()
  fromDate?: string;

  @ApiProperty({ description: 'Ngày kết thúc lọc (YYYY-MM-DD)', required: false })
  @IsOptional()
  @IsString()
  toDate?: string;
}
