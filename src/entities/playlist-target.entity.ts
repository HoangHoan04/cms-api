import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ETargetTypeEnum } from '~/common/enums';
import {
  BranchEntity,
  DeviceEntity,
  DeviceGroupEntity,
  PlaylistEntity,
} from '.';
import { BaseEntity } from './base.entity';
@Entity('playlist_targets')
export class PlaylistTargetEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'playlistId' })
  playlistId: string;

  @ApiProperty({
    description: 'Loại phân mục tiêu lịch phát sóng',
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

  @ApiProperty({ description: 'Ngày bắt đầu có hiệu lực hiển thị' })
  @Column({ type: 'date', nullable: false, name: 'startDate' })
  startDate: Date;

  @ApiProperty({ description: 'Ngày chấm dứt hiệu lực hiển thị' })
  @Column({ type: 'date', nullable: false, name: 'endDate' })
  endDate: Date;

  @ApiProperty({ description: 'Khung giờ mở màn hình phát trong ngày' })
  @Column({
    type: 'time',
    default: '00:00:00',
    nullable: false,
    name: 'startTime',
  })
  startTime: string;

  @ApiProperty({
    description: 'Khung giờ tắt / kết thúc chu kỳ phát trong ngày',
  })
  @Column({
    type: 'time',
    default: '23:59:59',
    nullable: false,
    name: 'endTime',
  })
  endTime: string;

  @ApiProperty({
    description:
      'Chuỗi danh sách các thứ trong tuần lặp lại, ví dụ "1,2,3,4,5"',
  })
  @Column({ type: 'varchar', length: 20, nullable: false, name: 'repeatDays' })
  repeatDays: string;

  @ApiProperty({ description: 'Độ ưu tiên phát sóng khi bị trùng lặp lịch' })
  @Column({ type: 'int', default: 1, nullable: false, name: 'priority' })
  priority: number;

  @ApiProperty({ description: 'Bật / tắt nhanh chiến dịch' })
  @Column({
    type: 'boolean',
    default: true,
    nullable: false,
    name: 'isActive',
  })
  isActive: boolean;

  // Relationships
  @ManyToOne(() => PlaylistEntity, (playlist) => playlist.playlistTargets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'playlistId' })
  playlist: PlaylistEntity;

  @ManyToOne(() => DeviceEntity, (device) => device.playlistTargets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device?: DeviceEntity;

  @ManyToOne(() => BranchEntity, (branch) => branch.playlistTargets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'branchId' })
  branch?: BranchEntity;

  @ManyToOne(() => DeviceGroupEntity, (group) => group.playlistTargets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'device_groupId' })
  deviceGroup?: DeviceGroupEntity;
}
