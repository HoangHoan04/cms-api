import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { DeviceEntity } from './device.entity';

@Entity('device_heartbeats')
@Index('IDX_DeviceHeartbeat_Device_Created', ['deviceId', 'createdAt'])
export class DeviceHeartbeatEntity extends BaseEntity {
  @ApiProperty({ description: 'ID thiết bị gửi heartbeat' })
  @Column({ type: 'uuid', nullable: false, name: 'deviceId' })
  deviceId: string;

  @ApiProperty({ description: 'Phần trăm sử dụng CPU' })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  cpuUsage?: number;

  @ApiProperty({ description: 'Phần trăm sử dụng RAM' })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  ramUsage?: number;

  @ApiProperty({ description: 'Dung lượng lưu trữ còn trống (MB)' })
  @Column({ type: 'int', nullable: true })
  storageFreeMb?: number;

  @ApiProperty({ description: 'Nhiệt độ thiết bị (Độ C)' })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  temperature?: number;

  @ApiProperty({ description: 'Phiên bản phần mềm hiện tại' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  appVersion?: string;

  @ApiProperty({ description: 'Loại kết nối mạng' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  networkType?: string;

  @ManyToOne(() => DeviceEntity, (device) => device.heartbeats, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
