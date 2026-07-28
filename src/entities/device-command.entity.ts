import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ECommandStatusEnum, ECommandTypeEnum } from '~/common/enums';
import { BaseEntity } from './base.entity';
import { DeviceEntity } from './device.entity';

@Entity('device_commands')
export class DeviceCommandEntity extends BaseEntity {
  @ApiProperty({ description: 'ID thiết bị nhận lệnh' })
  @Column({ type: 'uuid', nullable: false })
  deviceId: string;

  @ApiProperty({
    description: 'Loại lệnh hệ thống điều khiển từ xa',
    enum: ECommandTypeEnum,
  })
  @Column({ type: 'varchar', length: 50, nullable: false })
  commandType: string;

  @ApiProperty({ description: 'Tham số kèm theo lệnh dạng cấu trúc JSON' })
  @Column({ type: 'jsonb', nullable: true })
  payloadJson?: any;

  @ApiProperty({
    description: 'Trạng thái xử lý lệnh',
    enum: ECommandStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: ECommandStatusEnum.PENDING.code,
  })
  status: string;

  @ApiProperty({ description: 'Thời điểm gửi lệnh đến thiết bị' })
  @Column({ type: 'timestamptz', nullable: true })
  sentAt?: Date;

  @ApiProperty({ description: 'Thời điểm thiết bị xác nhận đã nhận lệnh' })
  @Column({ type: 'timestamptz', nullable: true })
  ackedAt?: Date;

  @ApiProperty({ description: 'Lý do thất bại' })
  @Column({ type: 'text', nullable: true })
  failedReason?: string;

  @ManyToOne(() => DeviceEntity, (device) => device.commands, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
