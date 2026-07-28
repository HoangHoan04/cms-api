import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { MediaEntity, PlaylistEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('playlist_items')
export class PlaylistItemEntity extends BaseEntity {
  @ApiProperty({ description: 'ID danh sách phát (playlist) chứa mục này' })
  @Column({ type: 'uuid', nullable: false })
  playlistId: string;

  @ApiProperty({ description: 'ID media (file) được phát trong mục này' })
  @Column({ type: 'uuid', nullable: false })
  mediaId: string;

  @ApiProperty({
    description: 'Khóa vùng hiển thị trong Layout kế thừa cấu trúc JSON',
  })
  @Column({ type: 'varchar', length: 50, nullable: false })
  zoneId: string;

  @ApiProperty({ description: 'Thứ tự phát trong danh sách' })
  @Column({ type: 'int', nullable: false })
  sortOrder: number;

  @ApiProperty({ description: 'Thời gian phát tài nguyên này (giây)' })
  @Column({ type: 'int', nullable: false })
  displayDuration: number;

  @ManyToOne(() => PlaylistEntity, (playlist) => playlist.playlistItems, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'playlistId' })
  playlist: PlaylistEntity;

  @ManyToOne(() => MediaEntity, (media) => media.playlistItems, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'mediaId' })
  media: MediaEntity;
}
