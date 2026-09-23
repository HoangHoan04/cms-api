import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { EFileTypeEnum } from '~/common/enums';
import {
  CompanyEntity,
  DeviceContentSyncEntity,
  EmergencyBroadcastEntity,
  PlaylistItemEntity,
  ProofOfPlayEntity,
} from '.';
import { BaseEntity } from './base.entity';
@Entity('medias')
export class MediaEntity extends BaseEntity {
  @ApiProperty({ description: 'ID công ty sở hữu media', required: false })
  @Column({ type: 'uuid', nullable: true })
  companyId?: string;

  @ApiProperty({ description: 'Tên hiển thị file media' })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @ApiProperty({ description: 'Đường dẫn file trên CDN/Storage' })
  @Column({ type: 'text', nullable: false })
  fileUrl: string;

  @ApiProperty({ description: 'Định dạng tài nguyên số', enum: EFileTypeEnum })
  @Column({ type: 'varchar', length: 50, nullable: false })
  fileType: string;

  @ApiProperty({ description: 'Dung lượng file tính bằng bytes' })
  @Column({ type: 'bigint', nullable: false })
  fileSize: number;

  @ApiProperty({ description: 'Thời lượng mặc định của video/audio (giây)' })
  @Column({ type: 'int', default: 0 })
  duration: number;

  @ApiProperty({ description: 'Mã SHA-256 đối chiếu toàn vẹn tệp tin' })
  @Column({ type: 'varchar', length: 64, nullable: true })
  checksum?: string;

  @ManyToOne(() => CompanyEntity, (company) => company.medias, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @OneToMany(() => PlaylistItemEntity, (item) => item.media)
  playlistItems: PlaylistItemEntity[];

  @OneToMany(() => DeviceContentSyncEntity, (sync) => sync.media)
  contentSyncs: DeviceContentSyncEntity[];

  @OneToMany(() => EmergencyBroadcastEntity, (eb) => eb.media)
  emergencyBroadcasts: EmergencyBroadcastEntity[];

  @OneToMany(() => ProofOfPlayEntity, (pop) => pop.media)
  proofOfPlays: ProofOfPlayEntity[];
}
