import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { DeviceEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('remote_screenshots')
export class RemoteScreenshotEntity extends BaseEntity {
  @ApiProperty({ description: 'ID thiết bị được chụp ảnh màn hình từ xa' })
  @Column({ type: 'uuid', nullable: false })
  deviceId: string;

  @ApiProperty({ description: 'Đường dẫn tệp ảnh chụp lưu trên Storage Cloud' })
  @Column({ type: 'text', nullable: false })
  imageUrl: string;

  @ManyToOne(() => DeviceEntity, (device) => device.screenshots, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
