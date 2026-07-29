import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { EPopStatusEnum } from '~/common/enums';
import { DeviceEntity, MediaEntity, PlaylistEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('proof_of_plays')
@Index('IDX_ProofOfPlay_Device_Played', ['deviceId', 'playedAt'])
export class ProofOfPlayEntity extends BaseEntity {
  @ApiProperty({ description: 'ID thiết bị đã phát nội dung' })
  @Column({ type: 'uuid', nullable: false })
  deviceId: string;

  @ApiProperty({ description: 'ID media (nội dung) đã được phát' })
  @Column({ type: 'uuid', nullable: false })
  mediaId: string;

  @ApiProperty({
    description: 'ID danh sách phát chứa media này (nếu có)',
    required: false,
  })
  @Column({ type: 'uuid', nullable: true })
  playlistId?: string;

  @ApiProperty({
    description: 'Thời khắc kết thúc phát trọn vẹn tệp quảng cáo',
  })
  @Column({ type: 'timestamptz', nullable: false })
  playedAt: Date;

  @ApiProperty({
    description: 'Tổng thời gian chạy thực tế đong đếm bằng giây',
  })
  @Column({ type: 'int', nullable: false })
  durationServed: number;

  @ApiProperty({
    description: 'Trạng thái tổng kết chu kỳ phát hình',
    enum: EPopStatusEnum,
  })
  @Column({ type: 'varchar', length: 50, default: EPopStatusEnum.SUCCESS.code })
  status: string;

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
