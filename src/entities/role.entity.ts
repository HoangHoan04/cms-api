import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { CompanyEntity, UserRoleEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('roles')
@Index('IDX_Role_Company_Code', ['companyId', 'code'], { unique: true })
export class RoleEntity extends BaseEntity {
  @ApiProperty({ description: 'ID công ty sở hữu vai trò' })
  @Column({ type: 'uuid', nullable: false, name: 'companyId' })
  companyId: string;

  @ApiProperty({ description: 'Mã vai trò viết liền không dấu' })
  @Column({ type: 'varchar', nullable: false, name: 'code' })
  code: string;

  @ApiProperty({ description: 'Tên hiển thị của vai trò' })
  @Column({ type: 'varchar', nullable: false, name: 'name' })
  name: string;

  @ApiProperty({ description: 'Mô tả chi tiết phạm vi trách nhiệm' })
  @Column({ type: 'text', nullable: true, name: 'description' })
  description?: string;

  @ApiProperty({
    description: 'Chuỗi JSON stringify cấu hình phân quyền menu UI',
  })
  @Column({ type: 'text', nullable: true, name: 'roleStringify' })
  roleStringify?: string;

  @ApiProperty({ description: 'Danh sách các Endpoint API được phép truy cập' })
  @Column({ type: 'text', nullable: true, name: 'lstPathApiAccess' })
  lstPathApiAccess?: string;

  @ApiProperty({
    description: 'Danh sách các Endpoint API bị cấm truy cập tuyệt đối',
  })
  @Column({ type: 'text', nullable: true, name: 'lstPathApiNoAccess' })
  lstPathApiNoAccess?: string;

  @ManyToOne(() => CompanyEntity, (company) => company.roles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @OneToMany(() => UserRoleEntity, (ur) => ur.role)
  userRoles: UserRoleEntity[];
}
