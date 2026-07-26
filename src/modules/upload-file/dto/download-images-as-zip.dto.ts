import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsNotEmpty,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';

export class DownloadImagesAsZipDto {
  @ApiProperty({
    description:
      'Danh sách các URL của hình ảnh cần tải về và nén thành file zip',
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsUrl({}, { each: true })
  imageUrls: string[];

  @ApiProperty({
    description: 'Tên file zip đầu ra không có phần mở rộng .zip',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fileTitle: string;
}
