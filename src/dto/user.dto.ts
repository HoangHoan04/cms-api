import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { EUserStatusEnum } from '~/common/enums';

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
  @Expose()
  @ApiPropertyOptional({ description: 'ID nhân viên sở hữu tài khoản' })
  employeeId?: string;
}
