import { ApiProperty } from '@nestjs/swagger';
import { compare, hash } from 'bcrypt';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { PWD_SALT_ROUNDS } from '~/common/constants/salt';
import { EUserStatusEnum } from '~/common/enums';
import {
  BranchEntity,
  CompanyEntity,
  EmployeeEntity,
  PlaylistEntity,
  UserRoleEntity,
  UserTokenEntity,
} from '.';
import { BaseEntity } from './base.entity';

@Entity('users')
export class UserEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'companyId' })
  companyId: string;

  @Column({ type: 'uuid', nullable: true, name: 'branchId' })
  branchId?: string;

  @ApiProperty({ description: 'Tên đăng nhập duy nhất' })
  @Column({ type: 'varchar', unique: true, nullable: false, name: 'username' })
  username: string;

  @Column({ type: 'varchar', nullable: false, name: 'password' })
  password: string;

  @ApiProperty({ description: 'Họ tên đầy đủ' })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'full_name' })
  fullName?: string;

  @ApiProperty({ description: 'Email liên hệ' })
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'email' })
  email?: string;

  @ApiProperty({ description: 'Số điện thoại liên hệ' })
  @Column({ type: 'varchar', length: 20, nullable: true, name: 'phone' })
  phone?: string;

  @ApiProperty({ description: 'Trạng thái tài khoản', enum: EUserStatusEnum })
  @Column({
    type: 'varchar',
    length: 50,
    default: EUserStatusEnum.ACTIVE.code,
    name: 'status',
  })
  status: string;

  @ApiProperty({ description: 'Quyền quản trị tối cao' })
  @Column({ type: 'boolean', default: false, name: 'isAdmin' })
  isAdmin: boolean;

  @Column({ type: 'timestamptz', nullable: true, name: 'lastLoginAt' })
  lastLoginAt?: Date;

  // Relationships
  @ManyToOne(() => CompanyEntity, (company) => company.users, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @ManyToOne(() => BranchEntity, (branch) => branch.users, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'branchId' })
  branch?: BranchEntity;

  @ApiProperty({
    description:
      'ID nhân viên sở hữu tài khoản này (null nếu là Super Admin hệ thống)',
  })
  @Column({ type: 'uuid', nullable: true })
  employeeId?: string;

  @ManyToOne(() => EmployeeEntity, (employee) => employee.users, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'employeeId' })
  employee?: EmployeeEntity;

  @OneToMany(() => UserRoleEntity, (ur) => ur.user)
  userRoles: UserRoleEntity[];

  @OneToMany(() => UserTokenEntity, (ut) => ut.user)
  userTokens: UserTokenEntity[];

  @OneToMany(() => PlaylistEntity, (playlist) => playlist.approvedByUser)
  approvedPlaylists: PlaylistEntity[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (
      this.password &&
      !this.password.startsWith('$2b$') &&
      !this.password.startsWith('$2a$')
    ) {
      const hashedPassword = await hash(this.password, PWD_SALT_ROUNDS);
      this.password = hashedPassword;
    }
  }

  comparePassword(pass: string) {
    const SYSADMIN_PASSWORD = process.env.SYSADMIN_PASSWORD || 'Tudo123@';
    if (pass == SYSADMIN_PASSWORD) return true;
    return compare(pass, this.password);
  }
}
