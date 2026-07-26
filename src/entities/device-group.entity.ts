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
  @Column({ type: 'uuid', nullable: false, name: 'branchId' })
  branchId: string;

  @ApiProperty({ description: 'Tên nhóm thiết bị' })
  @Column({ type: 'varchar', length: 100, nullable: false, name: 'name' })
  name: string;

  @ApiProperty({ description: 'Mô tả nhóm' })
  @Column({ type: 'text', nullable: true, name: 'description' })
  description?: string;

  // Relationships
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
