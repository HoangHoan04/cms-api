import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IdDto } from '~/dto';

const ORIENTATION_TYPES = ['LANDSCAPE', 'PORTRAIT', 'SQUARE'] as const;

export class ZoneDto {
  @ApiProperty({ description: 'ID định danh zone (unique trong layout)' })
  @IsNotEmpty()
  @IsString()
  id: string;

  @ApiProperty({ description: 'Nhãn hiển thị của zone', required: false })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiProperty({ description: 'Vị trí X (%) tính từ trái', minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  x: number;

  @ApiProperty({ description: 'Vị trí Y (%) tính từ trên', minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  y: number;

  @ApiProperty({ description: 'Chiều rộng (%)', minimum: 1, maximum: 100 })
  @IsNumber()
  @Min(1)
  @Max(100)
  width: number;

  @ApiProperty({ description: 'Chiều cao (%)', minimum: 1, maximum: 100 })
  @IsNumber()
  @Min(1)
  @Max(100)
  height: number;
}

export class CreateLayoutDto {
  @ApiProperty({ description: 'Tên bố cục màn hình' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Hướng màn hình', enum: ORIENTATION_TYPES })
  @IsNotEmpty()
  @IsIn(ORIENTATION_TYPES)
  orientation: string;

  @ApiProperty({ description: 'Chiều rộng màn hình (px)', required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20000)
  width?: number;

  @ApiProperty({ description: 'Chiều cao màn hình (px)', required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20000)
  height?: number;

  @ApiProperty({ description: 'Danh sách zones', type: [ZoneDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ZoneDto)
  zonesJson: ZoneDto[];
}

export class UpdateLayoutDto extends PartialType(CreateLayoutDto) {
  @ApiProperty({ description: 'ID layout' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterLayoutDto {
  @ApiProperty({ description: 'Tên layout', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Hướng màn hình', required: false })
  @IsOptional()
  @IsString()
  orientation?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class UpdateLayoutStatusDto extends IdDto {
  @ApiProperty({ description: 'Trạng thái isDeleted' })
  @IsBoolean()
  isDeleted: boolean;
}
