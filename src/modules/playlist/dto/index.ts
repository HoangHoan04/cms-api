import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { EApprovalStatusEnum } from '~/common/enums';

const APPROVAL_STATUSES = Object.values(EApprovalStatusEnum).map((s) => s.code);

export class CreatePlaylistDto {
  @ApiProperty({ description: 'Tên playlist' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: 'ID layout áp dụng' })
  @IsNotEmpty()
  @IsUUID()
  layoutId: string;
}

export class UpdatePlaylistDto extends PartialType(CreatePlaylistDto) {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class FilterPlaylistDto {
  @ApiProperty({ description: 'Tên playlist', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    description: 'Trạng thái duyệt',
    required: false,
    enum: APPROVAL_STATUSES,
  })
  @IsOptional()
  @IsIn(APPROVAL_STATUSES)
  approvalStatus?: string;

  @ApiProperty({ description: 'ID layout', required: false })
  @IsOptional()
  @IsUUID()
  layoutId?: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm', required: false })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;
}

export class RejectPlaylistDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Lý do từ chối', required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdatePlaylistStatusDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Trạng thái xóa mềm' })
  @IsBoolean()
  isDeleted: boolean;
}
