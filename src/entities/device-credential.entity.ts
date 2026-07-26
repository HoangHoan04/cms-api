import { Column, Entity, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { DeviceEntity } from './device.entity';

@Entity('device_credentials')
export class DeviceCredentialsEntity extends BaseEntity {
  @Column({ type: 'uuid', unique: true, nullable: false, name: 'deviceId' })
  deviceId: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    name: 'accessTokenHash',
  })
  accessTokenHash: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    name: 'refreshTokenHash',
  })
  refreshTokenHash?: string;

  @Column({ type: 'timestamptz', nullable: true, name: 'tokenExpiresAt' })
  tokenExpiresAt?: Date;

  @Column({ type: 'timestamptz', nullable: true, name: 'rotatedAt' })
  rotatedAt?: Date;

  // Relationships
  @OneToOne(() => DeviceEntity, (device) => device.credentials, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
