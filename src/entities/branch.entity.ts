import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import {
  CompanyEntity,
  DepartmentEntity,
  DeviceEntity,
  DeviceGroupEntity,
  DevicePairingCodeEntity,
  EmergencyBroadcastEntity,
  EmployeeEntity,
  PlaylistTargetEntity,
  UserEntity,
} from '.';
import { BaseEntity } from './base.entity';

@Entity('branches')
export class BranchEntity extends BaseEntity {
  @ApiProperty({ description: 'ID công ty (khóa ngoại)' })
  @Column({ name: 'companyId', type: 'uuid', nullable: false })
  companyId: string;

  @ApiProperty({ description: 'Mã chi nhánh' })
  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  code: string;

  @ApiProperty({ description: 'Tên chi nhánh' })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @ApiProperty({ description: 'Địa chỉ chi nhánh' })
  @Column({ type: 'text', nullable: true })
  address?: string;

  @ApiProperty({ description: 'Số điện thoại chi nhánh' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @ApiProperty({
    description:
      'Timezone chi nhánh, dùng để Player áp đúng khung giờ lịch phát theo địa phương',
  })
  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
    default: 'Asia/Ho_Chi_Minh',
  })
  timezone: string;

  @ManyToOne(() => CompanyEntity, (company) => company.branches, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @ApiProperty({ description: 'Danh sách phòng ban thuộc chi nhánh' })
  @OneToMany(() => DepartmentEntity, (department) => department.branch)
  departments: DepartmentEntity[];

  @ApiProperty({ description: 'Danh sách nhân viên thuộc chi nhánh' })
  @OneToMany(() => EmployeeEntity, (employee) => employee.branch)
  employees: EmployeeEntity[];

  @OneToMany(() => UserEntity, (user) => user.branch)
  users: UserEntity[];

  @OneToMany(() => DeviceGroupEntity, (group) => group.branch)
  deviceGroups: DeviceGroupEntity[];

  @OneToMany(() => DeviceEntity, (device) => device.branch)
  devices: DeviceEntity[];

  @OneToMany(() => DevicePairingCodeEntity, (code) => code.branch)
  pairingCodes: DevicePairingCodeEntity[];

  @OneToMany(() => PlaylistTargetEntity, (target) => target.branch)
  playlistTargets: PlaylistTargetEntity[];

  @OneToMany(() => EmergencyBroadcastEntity, (eb) => eb.branch)
  emergencyBroadcasts: EmergencyBroadcastEntity[];
}
