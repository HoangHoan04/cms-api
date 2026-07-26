import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { EEmployeeStatusEnum } from '~/common/enums';
import { BranchEntity, CompanyEntity, DepartmentEntity, UserEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('employees')
export class EmployeeEntity extends BaseEntity {
  @ApiProperty({ description: 'Mã nhân viên nội bộ' })
  @Column({ type: 'varchar', length: 50, nullable: false, unique: true })
  code: string;

  @ApiProperty({ description: 'Họ tên đầy đủ' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  fullName: string;

  @ApiProperty({ description: 'Email nhân viên' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  email?: string;

  @ApiProperty({ description: 'Số điện thoại' })
  @Column({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @ApiProperty({ description: 'Chức danh công việc' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  position?: string;

  @ApiProperty({ description: 'Giới tính' })
  @Column({ type: 'varchar', length: 10, nullable: true })
  gender?: string;

  @ApiProperty({ description: 'Ngày sinh' })
  @Column({ type: 'date', nullable: true })
  dateOfBirth?: Date;

  @ApiProperty({ description: 'Ngày vào làm' })
  @Column({ type: 'date', nullable: true })
  hireDate?: Date;

  @ApiProperty({ description: 'Ngày nghỉ việc (nếu có)' })
  @Column({ type: 'date', nullable: true })
  terminationDate?: Date;

  @ApiProperty({ description: 'Ảnh đại diện' })
  @Column({ type: 'text', nullable: true })
  avatarUrl?: string;

  @ApiProperty({ description: 'Trạng thái làm việc' })
  @Column({
    type: 'varchar',
    length: 50,
    nullable: false,
    default: EEmployeeStatusEnum.ACTIVE.code,
  })
  status: string;

  @ApiProperty({ description: 'ID công ty' })
  @Column({ type: 'uuid', nullable: false, name: 'companyId' })
  companyId: string;

  @ManyToOne(() => CompanyEntity, (company) => company.employees, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @ApiProperty({
    description: 'ID chi nhánh trực thuộc (nếu không gắn phòng ban)',
  })
  @Column({ type: 'uuid', nullable: true, name: 'branchId' })
  branchId?: string;

  @ManyToOne(() => BranchEntity, (branch) => branch.employees, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'branchId' })
  branch?: BranchEntity;

  @ApiProperty({ description: 'ID phòng ban trực thuộc' })
  @Column({ type: 'uuid', nullable: true, name: 'departmentId' })
  departmentId?: string;

  @ManyToOne(() => DepartmentEntity, (dept) => dept.employees, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'departmentId' })
  department?: DepartmentEntity;

  @ApiProperty({
    description: 'Danh sách tài khoản đăng nhập gắn với nhân viên này',
  })
  @OneToMany(() => UserEntity, (user) => user.employee)
  users: UserEntity[];
}
