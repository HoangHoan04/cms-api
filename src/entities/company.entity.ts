import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, OneToMany } from 'typeorm';
import { ECompanyStatusEnum } from '~/common/enums';
import {
  BranchEntity,
  DepartmentEntity,
  EmergencyBroadcastEntity,
  EmployeeEntity,
  LayoutEntity,
  MediaEntity,
  PlaylistEntity,
  RoleEntity,
  UserEntity,
} from '.';
import { BaseEntity } from './base.entity';

@Entity('companies')
export class CompanyEntity extends BaseEntity {
  @ApiProperty({ description: 'Mã công ty' })
  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  code: string;

  @ApiProperty({ description: 'Tên công ty' })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @ApiProperty({ description: 'Địa chỉ công ty' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  address?: string;

  @ApiProperty({ description: 'Số điện thoại công ty' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @ApiProperty({ description: 'Email công ty' })
  @Column({ type: 'varchar', length: 255, nullable: true })
  email?: string;

  @ApiProperty({ description: 'Trạng thái công ty' })
  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
    default: ECompanyStatusEnum.ACTIVE.code,
  })
  status: string;

  @ApiProperty({ description: 'Danh sách chi nhánh của công ty' })
  @OneToMany(() => BranchEntity, (branch) => branch.company)
  branches: BranchEntity[];

  @ApiProperty({ description: 'Danh sách phòng ban của công ty' })
  @OneToMany(() => DepartmentEntity, (department) => department.company)
  departments: DepartmentEntity[];

  @ApiProperty({ description: 'Danh sách nhân viên của công ty' })
  @OneToMany(() => EmployeeEntity, (employee) => employee.company)
  employees: EmployeeEntity[];

  @ApiProperty({ description: 'Danh sách vai trò của công ty' })
  @OneToMany(() => RoleEntity, (role) => role.company)
  roles: RoleEntity[];

  @ApiProperty({ description: 'Danh sách người dùng của công ty' })
  @OneToMany(() => UserEntity, (user) => user.company)
  users: UserEntity[];

  @ApiProperty({ description: 'Danh sách phương tiện của công ty' })
  @OneToMany(() => MediaEntity, (media) => media.company)
  medias: MediaEntity[];

  @ApiProperty({ description: 'Danh sách bố cục của công ty' })
  @OneToMany(() => LayoutEntity, (layout) => layout.company)
  layouts: LayoutEntity[];

  @ApiProperty({ description: 'Danh sách danh sách phát của công ty' })
  @OneToMany(() => PlaylistEntity, (playlist) => playlist.company)
  playlists: PlaylistEntity[];

  @ApiProperty({ description: 'Danh sách phát báo khẩn cấp của công ty' })
  @OneToMany(() => EmergencyBroadcastEntity, (eb) => eb.company)
  emergencyBroadcasts: EmergencyBroadcastEntity[];
}
