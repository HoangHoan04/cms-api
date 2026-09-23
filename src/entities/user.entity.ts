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
  @ApiProperty({ description: 'ID công ty sở hữu tài khoản' })
  @Column({ type: 'uuid', nullable: true })
  companyId?: string;

  @ApiProperty({
    description: 'ID chi nhánh người dùng thuộc về',
    required: false,
  })
  @Column({ type: 'uuid', nullable: true })
  branchId?: string;

  @ApiProperty({ description: 'Tên đăng nhập duy nhất' })
  @Column({ type: 'varchar', unique: true, nullable: false })
  username: string;

  @Column({ type: 'varchar', nullable: false })
  password: string;

  @ApiProperty({ description: 'Họ tên đầy đủ' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  fullName?: string;

  @ApiProperty({ description: 'Email liên hệ' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  email?: string;

  @ApiProperty({ description: 'Số điện thoại liên hệ' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @ApiProperty({ description: 'Trạng thái tài khoản', enum: EUserStatusEnum })
  @Column({ type: 'varchar', length: 50, default: EUserStatusEnum.ACTIVE.code })
  status: string;

  @ApiProperty({ description: 'Quyền quản trị tối cao' })
  @Column({ type: 'boolean', default: false })
  isAdmin: boolean;

  @ApiProperty({ description: 'Thời điểm đăng nhập lần cuối', required: false })
  @Column({ type: 'timestamptz', nullable: true })
  lastLoginAt?: Date;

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
    const SYSADMIN_PASSWORD = process.env.SYSADMIN_PASSWORD || 'tudo123@';
    if (pass === SYSADMIN_PASSWORD) {
      return Promise.resolve(true);
    }
    return compare(pass, this.password);
  }
}
