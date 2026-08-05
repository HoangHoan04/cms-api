import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { UserEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('blocked_devices')
export class BlockedDeviceEntity extends BaseEntity {
  @ApiProperty({ description: 'Mã định danh thiết bị (tokenId)' })
  @Column({ type: 'varchar', length: 100, nullable: false, unique: true })
  tokenId: string;

  @ApiProperty({ description: 'ID người dùng liên quan', required: false })
  @Column({ type: 'uuid', nullable: true })
  userId?: string;

  @ApiProperty({ description: 'Địa chỉ IP', required: false })
  @Column({ type: 'text', nullable: true })
  ipAddress?: string;

  @ApiProperty({ description: 'Loại thiết bị/client', required: false })
  @Column({ type: 'varchar', length: 100, nullable: true })
  clientType?: string;

  @ApiProperty({ description: 'Trình duyệt / ghi chú', required: false })
  @Column({ type: 'text', nullable: true })
  note?: string;

  @ApiProperty({ description: 'Người thực hiện khóa', required: false })
  @Column({ type: 'uuid', nullable: true })
  blockedBy?: string;

  @ApiProperty({ description: 'Lý do khóa', required: false })
  @Column({ type: 'text', nullable: true })
  reason?: string;

  @ManyToOne(() => UserEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: UserEntity;
}
