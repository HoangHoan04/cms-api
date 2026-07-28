import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from './base.entity';

@Entity('action_logs')
@Index('IDX_Function', ['functionType', 'functionId'])
export class ActionLogEntity extends BaseEntity {
  @ApiProperty({ description: 'ID người dùng thực hiện hành động' })
  @Column({ type: 'varchar', length: 36, nullable: true })
  createdByCode: string;

  @ApiProperty({ description: 'Tên người dùng thực hiện hành động' })
  @Column({ type: 'varchar', length: 250, nullable: false })
  createdByName: string;

  @ApiProperty({ description: 'Ghi chú bổ sung về hành động' })
  @Column({ type: 'varchar', length: 500, nullable: true })
  createdNote?: string;

  @ApiProperty({ description: 'Loại hành động' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  actionType?: string;

  @ApiProperty({ description: 'ID thực thể bị tác động' })
  @Column({ type: 'varchar', length: 36, nullable: false })
  functionId?: string;

  @ApiProperty({ description: 'Tên bảng thực thể bị tác động' })
  @Column({ type: 'varchar', length: 36, nullable: false })
  functionType?: string;

  @ApiProperty({ description: 'Lưu trữ giá trị cũ dưới dạng JSON' })
  @Column({ type: 'jsonb', nullable: true })
  oldValue?: any;

  @ApiProperty({ description: 'Lưu trữ giá trị mới dưới dạng JSON' })
  @Column({ type: 'jsonb', nullable: true })
  newValue?: any;

  @ApiProperty({ description: 'Địa chỉ IP của người dùng' })
  @Column({ type: 'varchar', length: 45, nullable: true })
  ipAddress?: string;

  @ApiProperty({ description: 'Mô tả chi tiết hành động' })
  @Column({ type: 'text', nullable: true })
  description?: string;
}
