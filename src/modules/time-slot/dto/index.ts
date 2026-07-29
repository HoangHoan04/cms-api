import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateTimeSlotDto {
  @ApiProperty({ description: 'Tên khung giờ phát' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: 'Thời gian bắt đầu (HH:mm:ss)', example: '08:00:00' })
  @IsNotEmpty()
  @IsString()
  startTime: string;

  @ApiProperty({ description: 'Thời gian kết thúc (HH:mm:ss)', example: '17:00:00' })
  @IsNotEmpty()
  @IsString()
  endTime: string;

  @ApiProperty({ description: 'Mô tả', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Ngoại lệ (JSON)', required: false })
  @IsOptional()
  exceptions?: any;
}

export class UpdateTimeSlotDto extends PartialType(CreateTimeSlotDto) {
  @ApiProperty({ description: 'ID khung giờ phát' })
  @IsNotEmpty()
  @IsString()
  id: string;
}

export class FilterTimeSlotDto {
  @ApiProperty({ description: 'Tên khung giờ phát', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}
