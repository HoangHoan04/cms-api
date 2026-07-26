import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { RoleEntity, UserEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('user_roles')
@Index('IDX_UserRole_Unique', ['userId', 'roleId'], { unique: true })
export class UserRoleEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'userId' })
  userId: string;

  @Column({ type: 'uuid', nullable: false, name: 'roleId' })
  roleId: string;

  @ApiProperty({ description: 'Trạng thái hiệu lực' })
  @Column({ type: 'boolean', default: true, name: 'isActive' })
  isActive: boolean;

  @Column({ type: 'timestamptz', nullable: true, name: 'assignedDate' })
  assignedDate?: Date;

  @Column({ type: 'text', nullable: true, name: 'note' })
  note?: string;

  // Relationships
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
