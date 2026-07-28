import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class RoleEmployeeCreateDto {
  @ApiProperty({ description: 'id vai trò' })
  @IsNotEmpty()
  @IsString()
  roleId: string;

  @ApiProperty({ description: 'danh sách nhân viên' })
  @IsOptional()
  lstEmployeeId: string[];
}

export class PermissionRoleUpdateDto {
  @ApiProperty({ description: 'id vai trò' })
  @IsNotEmpty()
  @IsString()
  roleId: string;

  @ApiProperty({ description: 'danh sách key phân quyền' })
  @IsOptional()
  lstChecked: string[];
}

export class RoleCreateDto {
  @ApiProperty({ description: 'Id công ty' })
  @IsNotEmpty()
  @IsUUID()
  companyId: string;

  @ApiProperty({ description: 'Mã' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: 'Tên' })
  @IsOptional()
  name: string;

  @ApiProperty({ description: 'Ghi chú' })
  @IsOptional()
  description: string;
}

export class RoleUpdateDto extends RoleCreateDto {
  @IsNotEmpty()
  @IsString()
  id: string;
}
