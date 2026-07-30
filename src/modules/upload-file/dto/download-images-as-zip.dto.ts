import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class DownloadImagesAsZipDto {
  @ApiProperty({ description: 'Danh sách URLs hình ảnh', type: [String] })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  imageUrls: string[];

  @ApiProperty({ description: 'Tiêu đề file zip' })
  @IsNotEmpty()
  @IsString()
  fileTitle: string;
}
