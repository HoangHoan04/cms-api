import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { ERecurrenceTypeEnum, ETargetTypeEnum } from '~/common/enums';
import {
  BranchEntity,
  DeviceEntity,
  DeviceGroupEntity,
  PlaylistEntity,
  TimeSlotEntity,
} from '.';
import { BaseEntity } from './base.entity';
@Entity('playlist_targets')
export class PlaylistTargetEntity extends BaseEntity {
  @ApiProperty({ description: 'ID playlist' })
  @Column({ type: 'uuid', nullable: false })
  playlistId: string;

  @ApiProperty({ description: 'ID khung giờ', required: false })
  @Column({ type: 'uuid', nullable: true })
  timeSlotId?: string;

  @ApiProperty({
    description: 'Loại đối tượng nhận nội dung',
    enum: ETargetTypeEnum,
  })
  @Column({ type: 'varchar', length: 50, nullable: false })
  targetType: string;

  @ApiProperty({ description: 'ID thiết bị', required: false })
  @Column({ type: 'uuid', nullable: true })
  deviceId?: string;

  @ApiProperty({ description: 'ID chi nhánh', required: false })
  @Column({ type: 'uuid', nullable: true })
  branchId?: string;

  @ApiProperty({ description: 'ID nhóm thiết bị', required: false })
  @Column({ type: 'uuid', nullable: true })
  deviceGroupId?: string;

  @ApiProperty({ description: 'Ngày bắt đầu hiệu lực' })
  @Column({ type: 'timestamptz', nullable: false })
  startDate: Date;

  @ApiProperty({ description: 'Ngày kết thúc hiệu lực' })
  @Column({ type: 'timestamptz', nullable: false })
  endDate: Date;

  @ApiProperty({ description: 'Kiểu lặp lại', enum: ERecurrenceTypeEnum })
  @Column({
    type: 'varchar',
    length: 20,
    default: ERecurrenceTypeEnum.NONE.code,
    nullable: false,
  })
  recurrenceType: string;

  @ApiProperty({ description: 'Khoảng lặp (VD: mỗi 2 tuần)', required: false })
  @Column({ type: 'int', nullable: true })
  recurrenceInterval?: number;

  @ApiProperty({
    description: 'Các thứ trong tuần áp dụng khi WEEKLY, VD "1,2,3,4,5"',
    required: false,
  })
  @Column({ type: 'varchar', length: 20, nullable: true })
  recurrenceDaysOfWeek?: string;

  @ApiProperty({ description: 'Ngày kết thúc lặp lại', required: false })
  @Column({ type: 'timestamptz', nullable: true })
  recurrenceEndDate?: Date;

  @ApiProperty({
    description: 'Độ ưu tiên khi trùng lịch, số càng cao càng ưu tiên',
  })
  @Column({ type: 'int', default: 1, nullable: false })
  priority: number;

  @ApiProperty({ description: 'Bật / tắt lịch' })
  @Column({ type: 'boolean', default: true, nullable: false })
  isActive: boolean;

  @ApiProperty({ description: 'Loại sự kiện ', required: false })
  @Column({ type: 'varchar', length: 50, nullable: true })
  eventType?: string;

  @ApiProperty({ description: 'Tên sự kiện ', required: false })
  @Column({ type: 'varchar', length: 200, nullable: true })
  eventName?: string;

  @ApiProperty({ description: 'Tỉ lệ chiếm sóng 0-100%', required: false })
  @Column({ type: 'int', nullable: true })
  airRatio?: number;

  @ApiProperty({ description: 'Số lượt phát tối đa mỗi giờ', required: false })
  @Column({ type: 'int', nullable: true })
  maxPlaysPerHour?: number;

  @ApiProperty({ description: 'Định vị địa lý (JSON)', required: false })
  @Column({ type: 'jsonb', nullable: true })
  geoLocation?: any;

  @ApiProperty({ description: 'Tiêu chí bổ sung', required: false })
  @Column({ type: 'varchar', length: 255, nullable: true })
  criteria?: string;

  @ManyToOne(() => PlaylistEntity, (playlist) => playlist.playlistTargets, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'playlistId' })
  playlist: PlaylistEntity;

  @ManyToOne(() => TimeSlotEntity, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'timeSlotId' })
  timeSlot?: TimeSlotEntity;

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
  @JoinColumn({ name: 'deviceGroupId' })
  deviceGroup?: DeviceGroupEntity;
}
