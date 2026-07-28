import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity } from 'typeorm';
import { EOrientationTypeEnum } from '~/common/enums';
import { BaseEntity } from './base.entity';

@Entity('screen_resolutions')
export class ScreenResolutionEntity extends BaseEntity {
  @ApiProperty({ description: 'Giá trị độ phân giải, VD: 1920x1080' })
  @Column({ type: 'varchar', length: 20, nullable: false })
  value: string;

  @ApiProperty({ description: 'Tên hiển thị, VD: Full HD (1920x1080) - 16:9' })
  @Column({ type: 'varchar', length: 200, nullable: false })
  label: string;

  @ApiProperty({ description: 'Chiều rộng (px)' })
  @Column({ type: 'int', nullable: false })
  width: number;

  @ApiProperty({ description: 'Chiều cao (px)' })
  @Column({ type: 'int', nullable: false })
  height: number;

  @ApiProperty({ description: 'Chiều hiển thị', enum: EOrientationTypeEnum })
  @Column({ type: 'varchar', length: 20, nullable: false })
  orientation: string;
}
