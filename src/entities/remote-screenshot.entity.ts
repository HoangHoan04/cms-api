import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { DeviceEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('remote_screenshots')
export class RemoteScreenshotEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'deviceId' })
  deviceId: string;

  @ApiProperty({ description: 'Đường dẫn tệp ảnh chụp lưu trên Storage Cloud' })
  @Column({ type: 'text', nullable: false, name: 'imageUrl' })
  imageUrl: string;

  // Relationships
  @ManyToOne(() => DeviceEntity, (device) => device.screenshots, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
