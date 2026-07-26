import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { EPopStatusEnum } from '~/common/enums';
import { DeviceEntity, MediaEntity, PlaylistEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('proof_of_plays')
export class ProofOfPlayEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'deviceId' })
  deviceId: string;

  @Column({ type: 'uuid', nullable: false, name: 'mediaId' })
  mediaId: string;

  @Column({ type: 'uuid', nullable: true, name: 'playlistId' })
  playlistId?: string;

  @ApiProperty({
    description: 'Thời khắc kết thúc phát trọn vẹn tệp quảng cáo',
  })
  @Column({ type: 'timestamptz', nullable: false, name: 'playedAt' })
  playedAt: Date;

  @ApiProperty({
    description: 'Tổng thời gian chạy thực tế đong đếm bằng giây',
  })
  @Column({ type: 'int', nullable: false, name: 'durationServed' })
  durationServed: number;

  @ApiProperty({
    description: 'Trạng thái tổng kết chu kỳ phát hình',
    enum: EPopStatusEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: EPopStatusEnum.SUCCESS.code,
    name: 'status',
  })
  status: string;

  // Relationships
  @ManyToOne(() => DeviceEntity, (device) => device.proofOfPlays, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deviceId' })
  device: DeviceEntity;

  @ManyToOne(() => MediaEntity, (media) => media.proofOfPlays, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mediaId' })
  media: MediaEntity;

  @ManyToOne(() => PlaylistEntity, (playlist) => playlist.proofOfPlays, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'playlistId' })
  playlist?: PlaylistEntity;
}
