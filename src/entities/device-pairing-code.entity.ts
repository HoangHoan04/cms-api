import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { EOsTypeEnum, EPairingStatusEnum } from '~/common/enums';
import { BranchEntity, DeviceEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('device_pairing_codes')
export class DevicePairingCodeEntity extends BaseEntity {
  @ApiProperty({
    description: 'Mã 6 số hiển thị trên màn hình lúc khởi động Player',
  })
  @Column({
    type: 'varchar',
    length: 10,
    unique: true,
    nullable: false,
    name: 'code',
  })
  code: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
    name: 'deviceHintCode',
  })
  deviceHintCode?: string;

  @ApiProperty({ description: 'Hệ điều hành Player', enum: EOsTypeEnum })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'osType' })
  osType?: string;

  @Column({ type: 'uuid', nullable: true, name: 'branchId' })
  branchId?: string;

  @Column({ type: 'uuid', nullable: true, name: 'deviceId' })
  deviceId?: string;

  @ApiProperty({
    description: 'Trạng thái mã pairing',
    enum: EPairingStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: EPairingStatusEnum.PENDING.code,
    name: 'status',
  })
  status: string;

  @Column({ type: 'timestamptz', nullable: false, name: 'expiresAt' })
  expiresAt: Date;

  @Column({ type: 'timestamptz', nullable: true, name: 'usedAt' })
  usedAt?: Date;

  @Column({ type: 'text', nullable: true, name: 'accessToken' })
  accessToken?: string;

  @Column({ type: 'text', nullable: true, name: 'refreshToken' })
  refreshToken?: string;

  @ManyToOne(() => BranchEntity, (branch) => branch.pairingCodes, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'branchId' })
  branch?: BranchEntity;

  @ManyToOne(() => DeviceEntity, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'deviceId' })
  device?: DeviceEntity;
}
