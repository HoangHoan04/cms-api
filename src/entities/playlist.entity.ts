import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { EApprovalStatusEnum } from '~/common/enums';
import {
  CompanyEntity,
  LayoutEntity,
  PlaylistItemEntity,
  PlaylistTargetEntity,
  ProofOfPlayEntity,
  UserEntity,
} from '.';
import { BaseEntity } from './base.entity';

@Entity('playlists')
export class PlaylistEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'companyId' })
  companyId: string;

  @Column({ type: 'uuid', nullable: false, name: 'layoutId' })
  layoutId: string;

  @ApiProperty({ description: 'Tên danh sách phát' })
  @Column({ type: 'varchar', length: 100, nullable: false, name: 'name' })
  name: string;

  @ApiProperty({
    description: 'Trạng thái phê duyệt nội dung của biên tập viên',
    enum: EApprovalStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: EApprovalStatusEnum.DRAFT.code,
    name: 'approvalStatus',
  })
  approvalStatus: string;

  @Column({ type: 'uuid', nullable: true, name: 'approvedBy' })
  approvedBy?: string;

  @Column({ type: 'timestamptz', nullable: true, name: 'approvedAt' })
  approvedAt?: Date;

  // Relationships
  @ManyToOne(() => CompanyEntity, (company) => company.playlists, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @ManyToOne(() => LayoutEntity, (layout) => layout.playlists, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'layoutId' })
  layout: LayoutEntity;

  @ManyToOne(() => UserEntity, (user) => user.approvedPlaylists, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'approvedBy' })
  approvedByUser?: UserEntity;

  @OneToMany(() => PlaylistItemEntity, (item) => item.playlist)
  playlistItems: PlaylistItemEntity[];

  @OneToMany(() => PlaylistTargetEntity, (target) => target.playlist)
  playlistTargets: PlaylistTargetEntity[];

  @OneToMany(() => ProofOfPlayEntity, (pop) => pop.playlist)
  proofOfPlays: ProofOfPlayEntity[];
}
