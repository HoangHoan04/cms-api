import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ETargetTypeEnum } from '~/common/enums';
import {
  BranchEntity,
  CompanyEntity,
  DeviceEntity,
  DeviceGroupEntity,
  MediaEntity,
} from '.';
import { BaseEntity } from './base.entity';

@Entity('emergency_broadcasts')
export class EmergencyBroadcastEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'companyId' })
  companyId: string;

  @Column({ type: 'uuid', nullable: false, name: 'mediaId' })
  mediaId: string;

  @ApiProperty({
    description: 'Phạm vi phân phối khẩn cấp',
    enum: ETargetTypeEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
  })
  targetType: string;

  @Column({ type: 'uuid', nullable: true, name: 'deviceId' })
  deviceId?: string;

  @Column({ type: 'uuid', nullable: true, name: 'branchId' })
  branchId?: string;

  @Column({ type: 'uuid', nullable: true, name: 'deviceGroupId' })
  deviceGroupId?: string;

  @ApiProperty({
    description: 'Nội dung thông báo dạng văn bản overlay đè lên',
  })
  @Column({ type: 'text', nullable: true, name: 'message' })
  message?: string;

  @Column({
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
    nullable: false,
    name: 'startsAt',
  })
  startsAt: Date;

  @Column({ type: 'timestamptz', nullable: false, name: 'expiresAt' })
  expiresAt: Date;

  @Column({
    type: 'boolean',
    default: true,
    nullable: false,
    name: 'is_active',
  })
  isActive: boolean;

  // Relationships
  @ManyToOne(() => CompanyEntity, (company) => company.emergencyBroadcasts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @ManyToOne(() => MediaEntity, (media) => media.emergencyBroadcasts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mediaId' })
  media: MediaEntity;

  @ManyToOne(() => DeviceEntity, (device) => device.emergencyBroadcasts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device?: DeviceEntity;

  @ManyToOne(() => BranchEntity, (branch) => branch.emergencyBroadcasts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'branchId' })
  branch?: BranchEntity;

  @ManyToOne(() => DeviceGroupEntity, (group) => group.emergencyBroadcasts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceGroupId' })
  deviceGroup?: DeviceGroupEntity;
}
