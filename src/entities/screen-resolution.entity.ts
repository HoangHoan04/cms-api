import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity } from 'typeorm';
import { EOrientationTypeEnum } from '~/common/enums';
import { BaseEntity } from './base.entity';

@Entity('screen_resolutions')
export class ScreenResolutionEntity extends BaseEntity {
  @ApiProperty({ description: 'Giá trị độ phân giải, VD: 1920x1080' })
  @Column({ type: 'varchar', length: 20, nullable: false, name: 'value' })
  value: string;

  @ApiProperty({ description: 'Tên hiển thị, VD: Full HD (1920x1080) - 16:9' })
  @Column({ type: 'varchar', length: 200, nullable: false, name: 'label' })
  label: string;

  @ApiProperty({ description: 'Chiều rộng (px)' })
  @Column({ type: 'int', nullable: false, name: 'width' })
  width: number;

  @ApiProperty({ description: 'Chiều cao (px)' })
  @Column({ type: 'int', nullable: false, name: 'height' })
  height: number;

  @ApiProperty({ description: 'Chiều hiển thị', enum: EOrientationTypeEnum })
  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
    name: 'orientation',
  })
  orientation: string;
}
