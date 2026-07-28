import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { EOrientationTypeEnum } from '~/common/enums';

export class CreateScreenResolutionDto {
  @ApiProperty({ description: 'Giá trị độ phân giải, VD: 1920x1080' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  value: string;

  @ApiProperty({ description: 'Tên hiển thị, VD: Full HD (1920x1080) - 16:9' })
  @IsNotEmpty()
  @IsString()
  @MaxLength(200)
  label: string;

  @ApiProperty({ description: 'Chiều rộng (px)' })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  width: number;

  @ApiProperty({ description: 'Chiều cao (px)' })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  height: number;

  @ApiProperty({ description: 'Chiều hiển thị', enum: EOrientationTypeEnum })
  @IsNotEmpty()
  @IsString()
  @IsIn([EOrientationTypeEnum.LANDSCAPE.code, EOrientationTypeEnum.PORTRAIT.code, EOrientationTypeEnum.SQUARE.code])
  orientation: string;
}

export class UpdateScreenResolutionDto extends PartialType(CreateScreenResolutionDto) {
  @ApiProperty({ description: 'ID độ phân giải' })
  @IsNotEmpty()
  @IsString()
  id: string;
}

export class FilterScreenResolutionDto {
  @ApiProperty({ description: 'Giá trị độ phân giải', required: false })
  @IsOptional()
  @IsString()
  value?: string;

  @ApiProperty({ description: 'Tên hiển thị', required: false })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiProperty({ description: 'Chiều hiển thị', required: false })
  @IsOptional()
  @IsString()
  @IsIn([EOrientationTypeEnum.LANDSCAPE.code, EOrientationTypeEnum.PORTRAIT.code, EOrientationTypeEnum.SQUARE.code])
  orientation?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  isDeleted?: boolean;
}

export class SelectScreenResolutionDto {
  @ApiProperty({ description: 'ID độ phân giải', required: false })
  @IsOptional()
  @IsString()
  id?: string;
}
