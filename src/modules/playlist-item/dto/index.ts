import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';

export class AddPlaylistItemDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;

  @ApiProperty({ description: 'ID media' })
  @IsUUID()
  @IsNotEmpty()
  mediaId: string;

  @ApiProperty({ description: 'ID zone trong layout' })
  @IsNotEmpty()
  @IsString()
  zoneId: string;

  @ApiProperty({ description: 'Thứ tự phát' })
  @IsNumber()
  @Min(0)
  sortOrder: number;

  @ApiProperty({ description: 'Thời gian hiển thị (giây)', default: 10 })
  @IsNumber()
  @Min(1)
  displayDuration: number;
}

export class UpdatePlaylistItemDto extends PartialType(AddPlaylistItemDto) {
  @ApiProperty({ description: 'ID playlist item' })
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class ReorderItemDto {
  @ApiProperty({ description: 'ID playlist item' })
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty({ description: 'Thứ tự mới' })
  @IsNumber()
  @Min(0)
  sortOrder: number;
}

export class ReorderPlaylistItemsDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;

  @ApiProperty({ description: 'Danh sách thứ tự mới', type: [ReorderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReorderItemDto)
  items: ReorderItemDto[];
}

export class ListPlaylistItemDto {
  @ApiProperty({ description: 'ID playlist' })
  @IsUUID()
  @IsNotEmpty()
  playlistId: string;

  @ApiProperty({ description: 'Lọc theo zone', required: false })
  @IsOptional()
  @IsString()
  zoneId?: string;
}
