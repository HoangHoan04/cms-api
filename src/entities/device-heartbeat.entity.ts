import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { DeviceEntity } from './device.entity';

@Entity('device_heartbeats')
export class DeviceHeartbeatEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'deviceId' })
  deviceId: string;

  @ApiProperty({ description: 'Phần trăm sử dụng CPU' })
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    name: 'cpuUsage',
  })
  cpuUsage?: number;

  @ApiProperty({ description: 'Phần trăm sử dụng RAM' })
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    name: 'ramUsage',
  })
  ramUsage?: number;

  @ApiProperty({ description: 'Dung lượng lưu trữ còn trống (MB)' })
  @Column({ type: 'int', nullable: true, name: 'storageFreeMb' })
  storageFreeMb?: number;

  @ApiProperty({ description: 'Nhiệt độ thiết bị (Độ C)' })
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    name: 'temperature',
  })
  temperature?: number;

  @ApiProperty({ description: 'Phiên bản phần mềm hiện tại' })
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'appVersion' })
  appVersion?: string;

  @ApiProperty({ description: 'Loại kết nối mạng' })
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'networkType' })
  networkType?: string;

  // Relationships
  @ManyToOne(() => DeviceEntity, (device) => device.heartbeats, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
