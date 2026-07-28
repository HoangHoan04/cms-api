import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity('time_slots')
export class TimeSlotEntity extends BaseEntity {
  @ApiProperty({ description: 'Tên khung giờ phát' })
  @Column({ type: 'varchar', length: 200, nullable: false })
  name: string;

  @ApiProperty({ description: 'Thời gian bắt đầu (HH:mm:ss)' })
  @Column({ type: 'timestamptz', nullable: false })
  startTime: string;

  @ApiProperty({ description: 'Thời gian kết thúc (HH:mm:ss)' })
  @Column({ type: 'timestamptz', nullable: false })
  endTime: string;

  @ApiProperty({ description: 'Mô tả khung giờ phát', required: false })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({
    description: 'Danh sách ngoại lệ (ngày đặc biệt không áp dụng)',
    required: false,
  })
  @Column({ type: 'jsonb', nullable: true })
  exceptions?: any;
}
