import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { IdDto } from '~/dto';

export class CreateDepartmentDto {
  @ApiProperty({ description: 'Mã phòng ban' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: 'Tên phòng ban' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Mô tả chức năng phòng ban', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'ID công ty sở hữu phòng ban' })
  @IsNotEmpty()
  @IsUUID()
  companyId: string;

  @ApiProperty({
    description: 'ID chi nhánh (null nếu là phòng ban dùng chung cấp công ty)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({
    description: 'ID phòng ban cha (dựng cây tổ chức)',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  parentDepartmentId?: string;
}

export class UpdateDepartmentDto extends PartialType(CreateDepartmentDto) {
  @ApiProperty({ description: 'ID phòng ban' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterDepartmentDto {
  @ApiProperty({ description: 'Mã phòng ban', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên phòng ban', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'ID công ty sở hữu phòng ban', required: false })
  @IsOptional()
  @IsUUID()
  companyId?: string;

  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({ description: 'ID phòng ban cha', required: false })
  @IsOptional()
  @IsUUID()
  parentDepartmentId?: string;
}

export class SelectDepartmentDto {
  @ApiProperty({ description: 'ID phòng ban', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Mã phòng ban', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên phòng ban', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

export class UpdateDepartmentStatusDto extends IdDto {
  @ApiProperty({
    description: 'true: vô hiệu hóa (deactivate), false: kích hoạt (activate)',
  })
  @IsBoolean()
  isDeleted: boolean;
}
