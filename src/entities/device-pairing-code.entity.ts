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
  @Column({ type: 'varchar', length: 10, unique: true, nullable: false })
  code: string;

  @ApiProperty({
    description: 'Mã gợi ý hiển thị trên màn hình lúc khởi động Player',
  })
  @Column({ type: 'varchar', length: 100, nullable: true })
  deviceHintCode?: string;

  @ApiProperty({ description: 'Hệ điều hành Player', enum: EOsTypeEnum })
  @Column({ type: 'varchar', length: 100, nullable: true })
  osType?: string;

  @ApiProperty({ description: 'Địa chỉ IP của Player khi xin mã' })
  @Column({ type: 'varchar', length: 45, nullable: true, name: 'ipAddress' })
  ipAddress?: string;

  @ApiProperty({ description: 'ID chi nhánh' })
  @Column({ type: 'uuid', nullable: true })
  branchId?: string;

  @ApiProperty({ description: 'ID thiết bị' })
  @Column({ type: 'uuid', nullable: true })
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

  @ApiProperty({ description: 'Thời điểm hết hạn của mã pairing' })
  @Column({ type: 'timestamptz', nullable: false, name: 'expiresAt' })
  expiresAt: Date;

  @ApiProperty({ description: 'Thời điểm mã pairing được sử dụng' })
  @Column({ type: 'timestamptz', nullable: true, name: 'usedAt' })
  usedAt?: Date;

  @ApiProperty({ description: 'Access token được cấp khi pairing thành công' })
  @Column({ type: 'text', nullable: true, name: 'accessToken' })
  accessToken?: string;

  @ApiProperty({ description: 'Refresh token được cấp khi pairing thành công' })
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
