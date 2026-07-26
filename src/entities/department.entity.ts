// entities/department.entity.ts
import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BranchEntity, CompanyEntity, EmployeeEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('departments')
export class DepartmentEntity extends BaseEntity {
  @ApiProperty({ description: 'Mã phòng ban' })
  @Column({ type: 'varchar', length: 255, nullable: false, unique: true })
  code: string;

  @ApiProperty({ description: 'Tên phòng ban' })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @ApiProperty({ description: 'Mô tả chức năng phòng ban' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: 'ID công ty sở hữu phòng ban' })
  @Column({ type: 'uuid', nullable: false })
  companyId: string;

  @ManyToOne(() => CompanyEntity, (company) => company.departments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @ApiProperty({
    description: 'ID chi nhánh (null nếu là phòng ban dùng chung cấp công ty)',
  })
  @Column({ type: 'uuid', nullable: true })
  branchId?: string;

  @ManyToOne(() => BranchEntity, (branch) => branch.departments, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'branchId' })
  branch?: BranchEntity;

  @ApiProperty({ description: 'ID phòng ban cha (dựng cây tổ chức)' })
  @Column({ type: 'uuid', nullable: true })
  parentDepartmentId?: string;

  @ManyToOne(() => DepartmentEntity, (dept) => dept.children, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  @JoinColumn({ name: 'parentDepartmentId' })
  parentDepartment?: DepartmentEntity;

  @ApiProperty({ description: 'Danh sách phòng ban con' })
  @OneToMany(() => DepartmentEntity, (dept) => dept.parentDepartment)
  children: DepartmentEntity[];

  @ApiProperty({ description: 'Danh sách nhân viên thuộc phòng ban' })
  @OneToMany(() => EmployeeEntity, (employee) => employee.department)
  employees: EmployeeEntity[];
}
