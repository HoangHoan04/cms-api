import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { RoleEntity, UserEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('user_roles')
@Index('IDX_UserRole_Unique', ['userId', 'roleId'], { unique: true })
export class UserRoleEntity extends BaseEntity {
  @ApiProperty({ description: 'ID người dùng được gán vai trò' })
  @Column({ type: 'uuid', nullable: false })
  userId: string;

  @ApiProperty({ description: 'ID vai trò được gán cho người dùng' })
  @Column({ type: 'uuid', nullable: false })
  roleId: string;

  @ApiProperty({ description: 'Trạng thái hiệu lực' })
  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @ApiProperty({
    description: 'Ngày gán vai trò cho người dùng',
    required: false,
  })
  @Column({ type: 'timestamptz', nullable: true })
  assignedDate?: Date;

  @ApiProperty({
    description: 'Ghi chú thêm về việc gán vai trò',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  note?: string;

  @ManyToOne(() => UserEntity, (user) => user.userRoles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;

  @ManyToOne(() => RoleEntity, (role) => role.userRoles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'roleId' })
  role: RoleEntity;
}
