import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { IdDto } from '~/dto';

export class CreateEmployeeDto {
  @ApiProperty({ description: 'Mã nhân viên' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: 'Họ tên đầy đủ' })
  @IsNotEmpty()
  @IsString()
  fullName: string;

  @ApiProperty({ description: 'Email nhân viên', required: false })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ description: 'Số điện thoại', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ description: 'Chức danh công việc', required: false })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiProperty({ description: 'Giới tính', required: false })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiProperty({ description: 'Ngày sinh', required: false })
  @IsOptional()
  dateOfBirth?: Date;

  @ApiProperty({ description: 'Ngày vào làm', required: false })
  @IsOptional()
  hireDate?: Date;

  @ApiProperty({ description: 'Ngày nghỉ việc (nếu có)', required: false })
  @IsOptional()
  terminationDate?: Date;

  @ApiProperty({ description: 'Ảnh đại diện', required: false })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty({ description: 'Trạng thái làm việc', required: false })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ description: 'ID công ty', required: false })
  @IsOptional()
  @IsUUID()
  companyId?: string;

  @ApiProperty({ description: 'ID phòng ban', required: false })
  @IsOptional()
  @IsUUID()
  departmentId?: string;

  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  branchId?: string;
}

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {
  @ApiProperty({ description: 'ID nhân viên' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterEmployeeDto {
  @ApiProperty({ description: 'Mã nhân viên', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên nhân viên', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'ID công ty sở hữu nhân viên', required: false })
  @IsOptional()
  @IsUUID()
  companyId?: string;

  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({ description: 'ID phòng ban ', required: false })
  @IsOptional()
  @IsUUID()
  departmentId?: string;
}

export class SelectEmployeeDto {
  @ApiProperty({ description: 'ID nhân viên', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Mã nhân viên', required: false })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ description: 'Tên nhân viên', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

export class UpdateEmployeeStatusDto extends IdDto {
  @ApiProperty({
    description: 'true: vô hiệu hóa (deactivate), false: kích hoạt (activate)',
  })
  @IsBoolean()
  isDeleted: boolean;
}
