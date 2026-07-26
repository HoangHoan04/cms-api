import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { EUserStatusEnum } from '~/common/enums';

export class UserCreateDto {
  @ApiProperty({ description: 'ID công ty' })
  @IsUUID()
  companyId: string;

  @ApiPropertyOptional({ description: 'ID chi nhánh' })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({ description: 'Tên đăng nhập duy nhất' })
  @IsString()
  @MaxLength(50)
  username: string;

  @ApiProperty({ description: 'Mật khẩu' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ description: 'Họ tên đầy đủ' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  fullName?: string;

  @ApiPropertyOptional({ description: 'Email liên hệ' })
  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string;

  @ApiPropertyOptional({ description: 'Số điện thoại liên hệ' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({
    description: 'Trạng thái tài khoản',
    enum: EUserStatusEnum,
  })
  @IsOptional()
  @IsEnum(EUserStatusEnum)
  status?: string;

  @ApiPropertyOptional({
    description: 'Quyền quản trị tối cao',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isAdmin?: boolean;

  @ApiPropertyOptional({
    description:
      'ID nhân viên sở hữu tài khoản này (null nếu là Super Admin hệ thống)',
  })
  @IsOptional()
  @IsUUID()
  employeeId?: string;
}

export class UserUpdateDto extends PartialType(UserCreateDto) {}

export class UserFilterDto {
  @ApiPropertyOptional({ description: 'ID công ty' })
  @IsOptional()
  @IsUUID()
  companyId?: string;

  @ApiPropertyOptional({ description: 'ID chi nhánh' })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiPropertyOptional({ description: 'Tên đăng nhập' })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiPropertyOptional({
    description: 'Trạng thái tài khoản',
    enum: EUserStatusEnum,
  })
  @IsOptional()
  @IsEnum(EUserStatusEnum)
  status?: string;
}

@Exclude()
export class UserDto {
  @Expose()
  @ApiProperty({ description: 'ID người dùng' })
  id: string;

  @Expose()
  @ApiProperty({ description: 'ID công ty' })
  companyId: string;

  @Expose()
  @ApiPropertyOptional({ description: 'ID chi nhánh' })
  branchId?: string;

  @Expose()
  @ApiProperty({ description: 'Tên đăng nhập duy nhất' })
  username: string;

  @Expose()
  @ApiPropertyOptional({ description: 'Họ tên đầy đủ' })
  fullName?: string;

  @Expose()
  @ApiPropertyOptional({ description: 'Email liên hệ' })
  email?: string;

  @Expose()
  @ApiPropertyOptional({ description: 'Số điện thoại liên hệ' })
  phone?: string;

  @Expose()
  @ApiProperty({ description: 'Trạng thái tài khoản', enum: EUserStatusEnum })
  status: string;

  @Expose()
  @ApiProperty({ description: 'Quyền quản trị tối cao' })
  isAdmin: boolean;

  @Expose()
  @ApiPropertyOptional({ description: 'Thời điểm đăng nhập gần nhất' })
  lastLoginAt?: Date;

  @Expose()
  @ApiPropertyOptional({ description: 'Tên thiết bị đăng nhập' })
  deviceName?: string;

  @Expose()
  @ApiPropertyOptional({ description: 'Model thiết bị đăng nhập' })
  deviceModel?: string;

  @Expose()
  @ApiPropertyOptional({ description: 'ID nhân viên sở hữu tài khoản' })
  employeeId?: string;
}
