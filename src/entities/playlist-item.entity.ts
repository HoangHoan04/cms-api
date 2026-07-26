import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { MediaEntity, PlaylistEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('playlist_items')
export class PlaylistItemEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'playlistId' })
  playlistId: string;

  @Column({ type: 'uuid', nullable: false, name: 'mediaId' })
  mediaId: string;

  @ApiProperty({
    description: 'Khóa vùng hiển thị trong Layout kế thừa cấu trúc JSON',
  })
  @Column({ type: 'varchar', length: 50, nullable: false, name: 'zoneId' })
  zoneId: string;

  @ApiProperty({ description: 'Thứ tự phát trong danh sách' })
  @Column({ type: 'int', nullable: false, name: 'sortOrder' })
  sortOrder: number;

  @ApiProperty({ description: 'Thời gian phát tài nguyên này (giây)' })
  @Column({ type: 'int', nullable: false, name: 'displayDuration' })
  displayDuration: number;

  // Relationships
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
