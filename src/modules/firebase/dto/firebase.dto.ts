import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class FirebaseDto {
  @ApiProperty({ description: 'Id khách hàng' })
  @IsOptional()
  @IsString()
  customerId?: string;

  @ApiProperty({ description: 'tiêu đề gửi' })
  @IsNotEmpty()
  @IsString()
  title?: string;

  @ApiProperty({ description: 'nội dung' })
  @IsNotEmpty()
  @IsString()
  content?: string;

  @ApiProperty({
    description: 'Số badge trên icon app (số thông báo chưa đọc)',
  })
  @IsOptional()
  @IsNumber()
  badge?: number;
}
