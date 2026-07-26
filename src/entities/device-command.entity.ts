import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ECommandStatusEnum, ECommandTypeEnum } from '~/common/enums';
import { BaseEntity } from './base.entity';
import { DeviceEntity } from './device.entity';

@Entity('device_commands')
export class DeviceCommandEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'deviceId' })
  deviceId: string;

  @ApiProperty({
    description: 'Loại lệnh hệ thống điều khiển từ xa',
    enum: ECommandTypeEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
  })
  commandType: string;

  @ApiProperty({ description: 'Tham số kèm theo lệnh dạng cấu trúc JSON' })
  @Column({ type: 'jsonb', nullable: true, name: 'payloadJson' })
  payloadJson?: any;

  @ApiProperty({
    description: 'Trạng thái xử lý lệnh',
    enum: ECommandStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: ECommandStatusEnum.PENDING.code,
    name: 'status',
  })
  status: string;

  @Column({ type: 'timestamptz', nullable: true, name: 'sentAt' })
  sentAt?: Date;

  @Column({ type: 'timestamptz', nullable: true, name: 'ackedAt' })
  ackedAt?: Date;

  @Column({ type: 'text', nullable: true, name: 'failedReason' })
  failedReason?: string;

  // Relationships
  @ManyToOne(() => DeviceEntity, (device) => device.commands, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;
}
