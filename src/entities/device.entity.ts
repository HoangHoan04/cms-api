import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';
import {
  EDeviceStatusEnum,
  EOrientationTypeEnum,
  EOsTypeEnum,
} from '~/common/enums';
import {
  BranchEntity,
  DeviceCommandEntity,
  DeviceContentSyncEntity,
  DeviceCredentialsEntity,
  DeviceGroupEntity,
  DeviceHeartbeatEntity,
  EmergencyBroadcastEntity,
  PlaylistTargetEntity,
  ProofOfPlayEntity,
  RemoteScreenshotEntity,
  ScreenResolutionEntity,
} from '.';
import { BaseEntity } from './base.entity';

@Entity('devices')
export class DeviceEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'branchId' })
  branchId: string;

  @Column({ type: 'uuid', nullable: true, name: 'groupId' })
  groupId?: string;

  @ApiProperty({ description: 'Tên hiển thị thiết bị' })
  @Column({ type: 'varchar', length: 100, nullable: false, name: 'name' })
  name: string;

  @ApiProperty({
    description: 'Mã định danh phần cứng duy nhất (MAC/UUID Box)',
  })
  @Column({
    type: 'varchar',
    length: 100,
    unique: true,
    nullable: false,
    name: 'deviceCode',
  })
  deviceCode: string;

  @ApiProperty({ description: 'Hệ điều hành Player', enum: EOsTypeEnum })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'osType' })
  osType?: string;

  @ApiProperty({ description: 'Phiên bản app Player đang chạy' })
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'appVersion' })
  appVersion?: string;

  @ApiProperty({ description: 'Địa chỉ IP hiện tại của thiết bị' })
  @Column({ type: 'varchar', length: 45, nullable: true, name: 'ipAddress' })
  ipAddress?: string;

  @Column({ type: 'uuid', nullable: true, name: 'screenResolutionId' })
  screenResolutionId?: string;

  @ApiProperty({ description: 'Độ phân giải màn hình, VD 1920x1080' })
  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
    name: 'screenResolution',
  })
  screenResolution?: string;

  @ApiProperty({ description: 'Chiều hiển thị', enum: EOrientationTypeEnum })
  @Column({
    type: 'varchar',
    length: 100,
    default: EOrientationTypeEnum.LANDSCAPE.code,
    name: 'orientation',
  })
  orientation: string;

  @ApiProperty({ description: 'Trạng thái realtime', enum: EDeviceStatusEnum })
  @Column({
    type: 'varchar',
    length: 100,
    default: EDeviceStatusEnum.PENDING_ACTIVATION.code,
    name: 'status',
  })
  status: string;

  @Column({ type: 'timestamptz', nullable: true, name: 'lastPingAt' })
  lastPingAt?: Date;

  @Column({ type: 'timestamptz', nullable: true, name: 'activatedAt' })
  activatedAt?: Date;

  @ApiProperty({ description: 'Tên màn hình thực tế từ Player' })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'screenName' })
  screenName?: string;

  @ApiProperty({ description: 'Loại màn hình' })
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'screenType' })
  screenType?: string;

  @ApiProperty({ description: 'Mô tả thiết bị' })
  @Column({ type: 'text', nullable: true, name: 'description' })
  description?: string;

  @ApiProperty({ description: 'Địa chỉ MAC phần cứng' })
  @Column({ type: 'varchar', length: 50, nullable: true, name: 'macAddress' })
  macAddress?: string;

  @ApiProperty({ description: 'Ngôn ngữ hiển thị' })
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'language' })
  language?: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true, name: 'latitude' })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true, name: 'longitude' })
  longitude?: number;

  @Column({ type: 'int', nullable: true, name: 'storageTotalMb' })
  storageTotalMb?: number;

  @Column({ type: 'int', nullable: true, name: 'storageFreeMb' })
  storageFreeMb?: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, name: 'ramUsagePercent' })
  ramUsagePercent?: number;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'screenLabel' })
  screenLabel?: string;

  @Column({ type: 'boolean', default: false, name: 'defaultInterleave' })
  defaultInterleave: boolean;

  @Column({ type: 'boolean', default: false, name: 'emailAlertsEnabled' })
  emailAlertsEnabled: boolean;

  @Column({ type: 'jsonb', nullable: true, name: 'alertEmails' })
  alertEmails?: string[];

  @Column({ type: 'jsonb', nullable: true, name: 'screenConfig' })
  screenConfig?: Record<string, unknown>;

  @Column({ type: 'boolean', default: true, name: 'isSupported' })
  isSupported: boolean;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'timezone' })
  timezone?: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'remoteServerUrl' })
  remoteServerUrl?: string;

  @Column({ type: 'boolean', default: false, name: 'sharingEnabled' })
  sharingEnabled: boolean;

  @Column({ type: 'int', nullable: true, name: 'bandwidthLimitMbps' })
  bandwidthLimitMbps?: number;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'commercialLicenseKey' })
  commercialLicenseKey?: string;

  @Column({ type: 'boolean', default: false, name: 'cmsTransferEnabled' })
  cmsTransferEnabled: boolean;

  @Column({ type: 'boolean', default: false, name: 'isMobile' })
  isMobile: boolean;

  @Column({ type: 'boolean', default: false, name: 'isOutdoor' })
  isOutdoor: boolean;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'customId' })
  customId?: string;

  @Column({ type: 'decimal', precision: 12, scale: 4, nullable: true, name: 'costPerPlay' })
  costPerPlay?: number;

  @Column({ type: 'int', nullable: true, name: 'displaysPerPlay' })
  displaysPerPlay?: number;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'osVersion' })
  osVersion?: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'osSdk' })
  osSdk?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'manufacturer' })
  manufacturer?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'brand' })
  brand?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'model' })
  model?: string;

  @Column({ type: 'timestamptz', nullable: true, name: 'lastLoginAt' })
  lastLoginAt?: Date;

  @Column({ type: 'int', nullable: true, name: 'screenWidth' })
  screenWidth?: number;

  @Column({ type: 'int', nullable: true, name: 'screenHeight' })
  screenHeight?: number;

  @Column({ type: 'uuid', nullable: true, name: 'currentLayoutId' })
  currentLayoutId?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'currentLayoutName' })
  currentLayoutName?: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'lastCommandType' })
  lastCommandType?: string;

  @Column({ type: 'timestamptz', nullable: true, name: 'lastCommandAt' })
  lastCommandAt?: Date;

  @ManyToOne(() => ScreenResolutionEntity, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'screenResolutionId' })
  screenResolutionEntity?: ScreenResolutionEntity;

  @ManyToOne(() => BranchEntity, (branch) => branch.devices, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'branchId' })
  branch: BranchEntity;

  @ManyToOne(() => DeviceGroupEntity, (group) => group.devices, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'groupId' })
  deviceGroup?: DeviceGroupEntity;

  @OneToOne(() => DeviceCredentialsEntity, (cred) => cred.device)
  credentials: DeviceCredentialsEntity;

  @OneToMany(() => DeviceCommandEntity, (cmd) => cmd.device)
  commands: DeviceCommandEntity[];

  @OneToMany(() => DeviceHeartbeatEntity, (hb) => hb.device)
  heartbeats: DeviceHeartbeatEntity[];

  @OneToMany(() => RemoteScreenshotEntity, (ss) => ss.device)
  screenshots: RemoteScreenshotEntity[];

  @OneToMany(() => DeviceContentSyncEntity, (sync) => sync.device)
  contentSyncs: DeviceContentSyncEntity[];

  @OneToMany(() => PlaylistTargetEntity, (target) => target.device)
  playlistTargets: PlaylistTargetEntity[];

  @OneToMany(() => EmergencyBroadcastEntity, (eb) => eb.device)
  emergencyBroadcasts: EmergencyBroadcastEntity[];

  @OneToMany(() => ProofOfPlayEntity, (pop) => pop.device)
  proofOfPlays: ProofOfPlayEntity[];
}
