import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { ESyncStatusEnum } from '~/common/enums';
import { DeviceEntity, MediaEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('device_content_sync')
@Index('IDX_DeviceContentSync_Unique', ['deviceId', 'mediaId'], {
  unique: true,
})
export class DeviceContentSyncEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'deviceId' })
  deviceId: string;

  @Column({ type: 'uuid', nullable: false, name: 'mediaId' })
  mediaId: string;

  @ApiProperty({
    description: 'Mã băm kiểm tra file hiện đang được cache local tại Player',
  })
  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    name: 'localChecksum',
  })
  localChecksum?: string;

  @ApiProperty({
    description: 'Tiến độ đồng bộ dữ liệu',
    enum: ESyncStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: ESyncStatusEnum.PENDING.code,
    name: 'syncStatus',
  })
  syncStatus: string;

  @Column({ type: 'timestamptz', nullable: true, name: 'syncedAt' })
  syncedAt?: Date;

  @Column({ type: 'text', nullable: true, name: 'failedReason' })
  failedReason?: string;

  // Relationships
  @ManyToOne(() => DeviceEntity, (device) => device.contentSyncs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;

  @ManyToOne(() => MediaEntity, (media) => media.contentSyncs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mediaId' })
  media: MediaEntity;
}
