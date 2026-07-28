import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { DeviceEntity } from './device.entity';

@Entity('device_credentials')
export class DeviceCredentialsEntity extends BaseEntity {
  @ApiProperty({ description: 'ID thiết bị' })
  @Column({ type: 'uuid', unique: true, nullable: false })
  deviceId: string;

  @ApiProperty({ description: 'Mã băm access token' })
  @Column({ type: 'varchar', length: 255, nullable: false })
  accessTokenHash: string;

  @ApiProperty({ description: 'Mã băm refresh token' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  refreshTokenHash?: string;

  @ApiProperty({ description: 'Thời điểm hết hạn của access token' })
  @Column({ type: 'timestamptz', nullable: true })
  tokenExpiresAt?: Date;

  @ApiProperty({ description: 'Thời điểm token được xoay vòng' })
  @Column({ type: 'timestamptz', nullable: true })
  rotatedAt?: Date;

  @OneToOne(() => DeviceEntity, (device) => device.credentials, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
