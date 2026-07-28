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
  @ApiProperty({ description: 'ID chi nhánh' })
  @Column({ type: 'uuid', nullable: false })
  branchId: string;

  @ApiProperty({ description: 'ID nhóm thiết bị' })
  @Column({ type: 'uuid', nullable: true })
  groupId?: string;

  @ApiProperty({ description: 'Tên hiển thị thiết bị' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @ApiProperty({
    description: 'Mã định danh phần cứng duy nhất (MAC/UUID Box)',
  })
  @Column({ type: 'varchar', length: 100, unique: true, nullable: false })
  deviceCode: string;

  @ApiProperty({ description: 'Hệ điều hành Player', enum: EOsTypeEnum })
  @Column({ type: 'varchar', length: 100, nullable: true })
  osType?: string;

  @ApiProperty({ description: 'Phiên bản app Player đang chạy' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  appVersion?: string;

  @ApiProperty({ description: 'Địa chỉ IP hiện tại của thiết bị' })
  @Column({ type: 'varchar', length: 45, nullable: true })
  ipAddress?: string;

  @ApiProperty({ description: 'ID độ phân giải màn hình' })
  @Column({ type: 'uuid', nullable: true })
  screenResolutionId?: string;

  @ApiProperty({ description: 'Chiều hiển thị', enum: EOrientationTypeEnum })
  @Column({
    type: 'varchar',
    length: 100,
    default: EOrientationTypeEnum.LANDSCAPE.code,
  })
  orientation: string;

  @ApiProperty({ description: 'Trạng thái realtime', enum: EDeviceStatusEnum })
  @Column({
    type: 'varchar',
    length: 100,
    default: EDeviceStatusEnum.PENDING_ACTIVATION.code,
  })
  status: string;

  @ApiProperty({ description: 'Thời điểm thiết bị ping lần cuối' })
  @Column({ type: 'timestamptz', nullable: true })
  lastPingAt?: Date;

  @ApiProperty({ description: 'Thời điểm thiết bị được kích hoạt' })
  @Column({ type: 'timestamptz', nullable: true })
  activatedAt?: Date;

  @ApiProperty({ description: 'Tên màn hình thực tế từ Player' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  screenName?: string;

  @ApiProperty({ description: 'Loại màn hình' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  screenType?: string;

  @ApiProperty({ description: 'Mô tả thiết bị' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: 'Địa chỉ MAC phần cứng' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  macAddress?: string;

  @ApiProperty({ description: 'Ngôn ngữ hiển thị' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  language?: string;

  @ApiProperty({ description: 'Vị trí địa lý (vĩ độ - latitude)' })
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude?: number;

  @ApiProperty({ description: 'Vị trí địa lý (kinh độ - longitude)' })
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude?: number;

  @ApiProperty({ description: 'Tổng dung lượng lưu trữ (MB)' })
  @Column({ type: 'int', nullable: true })
  storageTotalMb?: number;

  @ApiProperty({ description: 'Dung lượng lưu trữ còn trống (MB)' })
  @Column({ type: 'int', nullable: true })
  storageFreeMb?: number;

  @ApiProperty({ description: 'Phần trăm sử dụng RAM' })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  ramUsagePercent?: number;

  @ApiProperty({ description: 'Nhãn màn hình' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  screenLabel?: string;

  @ApiProperty({
    description: 'Bật chế độ xen kẽ nội dung mặc định (default interleave)',
  })
  @Column({ type: 'boolean', default: false })
  defaultInterleave: boolean;

  @ApiProperty({ description: 'Kích hoạt cảnh báo email' })
  @Column({ type: 'boolean', default: false })
  emailAlertsEnabled: boolean;

  @ApiProperty({ description: 'Danh sách email nhận cảnh báo' })
  @Column({ type: 'jsonb', nullable: true })
  alertEmails?: string[];

  @ApiProperty({ description: 'Cấu hình màn hình (JSON)' })
  @Column({ type: 'jsonb', nullable: true })
  screenConfig?: Record<string, unknown>;

  @ApiProperty({ description: 'Có hỗ trợ CMS không?' })
  @Column({ type: 'boolean', default: true })
  isSupported: boolean;

  @ApiProperty({ description: 'Timezone thiết bị' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  timezone?: string;

  @ApiProperty({ description: 'URL server điều khiển từ xa' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  remoteServerUrl?: string;

  @ApiProperty({ description: 'Cho phép chia sẻ thiết bị' })
  @Column({ type: 'boolean', default: false })
  sharingEnabled: boolean;

  @ApiProperty({ description: 'Giới hạn băng thông (Mbps)' })
  @Column({ type: 'int', nullable: true })
  bandwidthLimitMbps?: number;

  @ApiProperty({ description: 'Mã bản quyền thương mại' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  commercialLicenseKey?: string;

  @ApiProperty({ description: 'Cho phép đồng bộ dữ liệu với CMS' })
  @Column({ type: 'boolean', default: false })
  cmsTransferEnabled: boolean;

  @ApiProperty({ description: 'Là thiết bị di động?' })
  @Column({ type: 'boolean', default: false })
  isMobile: boolean;

  @ApiProperty({ description: 'Là thiết bị ngoài trời?' })
  @Column({ type: 'boolean', default: false })
  isOutdoor: boolean;

  @ApiProperty({ description: 'Mã số nhận diện thiết bị (do người dùng đặt)' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  customId?: string;

  @ApiProperty({ description: 'Chi phí phát mỗi lần (USD)' })
  @Column({ type: 'decimal', precision: 12, scale: 4, nullable: true })
  costPerPlay?: number;

  @ApiProperty({ description: 'Số màn hình phát cùng lúc' })
  @Column({ type: 'int', nullable: true })
  displaysPerPlay?: number;

  @ApiProperty({ description: 'Phiên bản hệ điều hành' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  osVersion?: string;

  @ApiProperty({ description: 'Phiên bản SDK/API level của hệ điều hành' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  osSdk?: string;

  @ApiProperty({ description: 'Nhà sản xuất thiết bị' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  manufacturer?: string;

  @ApiProperty({ description: 'Thương hiệu thiết bị' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  brand?: string;

  @ApiProperty({ description: 'Mã/dòng model thiết bị' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  model?: string;

  @ApiProperty({ description: 'Thời điểm đăng nhập lần cuối' })
  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt?: Date;

  @ApiProperty({ description: 'Chiều rộng màn hình (px)' })
  @Column({ type: 'int', nullable: true })
  screenWidth?: number;

  @ApiProperty({ description: 'Chiều cao màn hình (px)' })
  @Column({ type: 'int', nullable: true })
  screenHeight?: number;

  @ApiProperty({
    description: 'ID layout (bố cục hiển thị) hiện tại đang áp dụng',
  })
  @Column({ type: 'uuid', nullable: true })
  currentLayoutId?: string;

  @ApiProperty({ description: 'Tên layout hiện tại đang áp dụng' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  currentLayoutName?: string;

  @ApiProperty({ description: 'Loại lệnh gần nhất gửi tới thiết bị' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  lastCommandType?: string;

  @ApiProperty({ description: 'Thời điểm gửi lệnh gần nhất tới thiết bị' })
  @Column({ type: 'timestamptz', nullable: true })
  lastCommandAt?: Date;

  @ManyToOne(() => ScreenResolutionEntity, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'screenResolutionId' })
  screenResolutions?: ScreenResolutionEntity;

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
