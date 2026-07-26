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

  @ApiProperty({ description: 'Độ phân giải màn hình, VD 1920x1080' })
  @Column({
    type: 'varchar',
    length: 20,
    nullable: true,
    name: 'screenResolution'  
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

  // Relationships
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
