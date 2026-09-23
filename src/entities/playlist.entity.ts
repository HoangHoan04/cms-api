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
  @ApiProperty({ description: 'ID công ty sở hữu danh sách phát' })
  @Column({ type: 'uuid', nullable: true })
  companyId?: string;

  @ApiProperty({ description: 'ID bố cục (layout) áp dụng cho danh sách phát' })
  @Column({ type: 'uuid', nullable: false })
  layoutId: string;

  @ApiProperty({ description: 'Tên danh sách phát' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @ApiProperty({
    description: 'Trạng thái phê duyệt nội dung của biên tập viên',
    enum: EApprovalStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: EApprovalStatusEnum.DRAFT.code,
  })
  approvalStatus: string;

  @ApiProperty({
    description: 'ID người dùng đã phê duyệt danh sách phát',
    required: false,
  })
  @Column({ type: 'uuid', nullable: true })
  approvedBy?: string;

  @ApiProperty({
    description: 'Thời điểm danh sách phát được phê duyệt',
    required: false,
  })
  @Column({ type: 'timestamptz', nullable: true })
  approvedAt?: Date;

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
