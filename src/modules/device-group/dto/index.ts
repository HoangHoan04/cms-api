import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { IdDto } from '~/dto';

export class CreateDeviceGroupDto {
  @ApiProperty({ description: 'ID chi nhánh (khóa ngoại)' })
  @IsNotEmpty()
  @IsUUID()
  branchId: string;

  @ApiProperty({ description: 'Mã nhóm thiết bị' })
  @IsNotEmpty()
  @IsString()
  code: string;

  @ApiProperty({ description: 'Tên nhóm thiết bị' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'Mô tả nhóm', required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateDeviceGroupDto extends PartialType(CreateDeviceGroupDto) {
  @ApiProperty({ description: 'ID nhóm thiết bị' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterDeviceGroupDto {
  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiProperty({ description: 'Tên nhóm thiết bị', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class SelectDeviceGroupDto {
  @ApiProperty({ description: 'ID nhóm thiết bị', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: 'Tên nhóm thiết bị', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

export class UpdateDeviceGroupStatusDto extends IdDto {
  @ApiProperty({
    description: 'true: vô hiệu hóa (deactivate), false: kích hoạt (activate)',
  })
  @IsBoolean()
  isDeleted: boolean;
}
