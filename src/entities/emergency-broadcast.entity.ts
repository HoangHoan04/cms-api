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
  @ApiProperty({ description: 'ID công ty sở hữu thông báo khẩn cấp' })
  @Column({ type: 'uuid', nullable: false })
  companyId: string;

  @ApiProperty({
    description: 'ID media (nội dung/hình ảnh/video) dùng để phát khẩn cấp',
  })
  @Column({ type: 'uuid', nullable: false })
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

  @ApiProperty({
    description:
      'ID thiết bị đích (nếu phạm vi phân phối là 1 thiết bị cụ thể)',
  })
  @Column({ type: 'uuid', nullable: true })
  deviceId?: string;

  @ApiProperty({
    description: 'ID chi nhánh đích (nếu phạm vi phân phối là theo chi nhánh)',
  })
  @Column({ type: 'uuid', nullable: true })
  branchId?: string;

  @ApiProperty({
    description:
      'ID nhóm thiết bị đích (nếu phạm vi phân phối là theo nhóm thiết bị)',
  })
  @Column({ type: 'uuid', nullable: true })
  deviceGroupId?: string;

  @ApiProperty({
    description: 'Nội dung thông báo dạng văn bản overlay đè lên',
  })
  @Column({ type: 'text', nullable: true })
  message?: string;

  @ApiProperty({ description: 'Thời điểm bắt đầu phát thông báo khẩn cấp' })
  @Column({
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
    nullable: false,
  })
  startsAt: Date;

  @ApiProperty({ description: 'Thời điểm thông báo khẩn cấp hết hạn' })
  @Column({ type: 'timestamptz', nullable: false })
  expiresAt: Date;

  @ApiProperty({ description: 'Thông báo khẩn cấp có đang hoạt động không' })
  @Column({ type: 'boolean', default: true, nullable: false })
  isActive: boolean;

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
