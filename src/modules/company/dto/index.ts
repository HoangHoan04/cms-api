import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { IdDto } from '~/dto';

export class CreateCompanyDto {
  @ApiProperty({ description: 'Mã công ty' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: 'Tên công ty' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Địa chỉ công ty', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Số điện thoại công ty', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'Email công ty', required: false })
  @IsOptional()
  @IsString()
  email?: string;
}

export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {
  @ApiProperty({ description: 'ID công ty' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterCompanyDto {
  @ApiProperty({ description: 'Mã công ty', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên công ty', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Địa chỉ công ty', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Số điện thoại công ty', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'Email công ty', required: false })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class SelectCompanyDto {
  @ApiProperty({ description: 'ID công ty', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Mã công ty', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên công ty', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

export class UpdateCompanyStatusDto extends IdDto {
  @ApiProperty({
    description: 'true: vô hiệu hóa (deactivate), false: kích hoạt (activate)',
  })
  @IsBoolean()
  isDeleted: boolean;
}
