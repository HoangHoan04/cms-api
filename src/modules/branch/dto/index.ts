import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { IdDto } from '~/dto';

export class CreateBranchDto {
  @ApiProperty({ description: 'Mã chi nhánh' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: 'Tên chi nhánh' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Địa chỉ chi nhánh', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Số điện thoại chi nhánh', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'Timezone', required: false })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiProperty({ description: 'ID công ty (khóa ngoại)' })
  @IsNotEmpty()
  @IsUUID()
  companyId: string;
}

export class UpdateBranchDto extends PartialType(CreateBranchDto) {
  @ApiProperty({ description: 'ID chi nhánh' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterBranchDto {
  @ApiProperty({ description: 'Mã chi nhánh', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên chi nhánh', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Địa chỉ chi nhánh', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ description: 'Số điện thoại chi nhánh', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'ID công ty (khóa ngoại)', required: false })
  @IsOptional()
  @IsUUID()
  companyId?: string;

  @ApiProperty({ description: 'Timezone', required: false })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class SelectBranchDto {
  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Mã chi nhánh', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên chi nhánh', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

export class UpdateBranchStatusDto extends IdDto {
  @ApiProperty({
    description: 'true: vô hiệu hóa (deactivate), false: kích hoạt (activate)',
  })
  @IsBoolean()
  isDeleted: boolean;
}
