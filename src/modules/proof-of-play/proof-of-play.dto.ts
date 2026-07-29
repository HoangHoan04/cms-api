import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class ProofOfPlayFilterDto {
  @ApiProperty({ description: 'Lọc theo ID thiết bị', required: false })
  @IsOptional()
  @IsUUID()
  deviceId?: string;

  @ApiProperty({ description: 'Lọc theo ID media', required: false })
  @IsOptional()
  @IsUUID()
  mediaId?: string;

  @ApiProperty({ description: 'Lọc theo ID playlist', required: false })
  @IsOptional()
  @IsUUID()
  playlistId?: string;

  @ApiProperty({
    description: 'Trạng thái phát: SUCCESS | INTERRUPTED | SKIPPED',
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: 'Ngày bắt đầu lọc (ISO)', required: false })
  @IsOptional()
  @IsString()
  fromDate?: string;

  @ApiProperty({ description: 'Ngày kết thúc lọc (ISO)', required: false })
  @IsOptional()
  @IsString()
  toDate?: string;
}
