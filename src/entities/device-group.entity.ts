import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import {
  BranchEntity,
  DeviceEntity,
  EmergencyBroadcastEntity,
  PlaylistTargetEntity,
} from '.';
import { BaseEntity } from './base.entity';

@Entity('device_groups')
export class DeviceGroupEntity extends BaseEntity {
  @ApiProperty({ description: 'ID chi nhánh' })
  @Column({ type: 'uuid', nullable: false })
  branchId: string;

  @ApiProperty({ description: 'Mã nhóm thiết bị' })
  @Column({ type: 'varchar', length: 50, nullable: false, unique: true })
  code: string;

  @ApiProperty({ description: 'Tên nhóm thiết bị' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @ApiProperty({ description: 'Mô tả nhóm' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ManyToOne(() => BranchEntity, (branch) => branch.deviceGroups, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'branchId' })
  branch: BranchEntity;

  @OneToMany(() => DeviceEntity, (device) => device.deviceGroup)
  devices: DeviceEntity[];

  @OneToMany(() => PlaylistTargetEntity, (target) => target.deviceGroup)
  playlistTargets: PlaylistTargetEntity[];

  @OneToMany(() => EmergencyBroadcastEntity, (eb) => eb.deviceGroup)
  emergencyBroadcasts: EmergencyBroadcastEntity[];
}
