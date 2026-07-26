import { ApiProperty } from '@nestjs/swagger';

export class PaginationDto<T = any> {
  @ApiProperty({ description: 'Điều kiện lọc' })
  where?: T;

  @ApiProperty({ description: 'Số record bỏ qua', example: 0 })
  skip: number;

  @ApiProperty({ description: 'Số record lấy', example: 10 })
  take: number;

  @ApiProperty({ description: 'Sắp xếp' })
  order?: any;
}
