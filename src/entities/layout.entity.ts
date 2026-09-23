import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { EOrientationTypeEnum } from '~/common/enums';
import { CompanyEntity, PlaylistEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('layouts')
export class LayoutEntity extends BaseEntity {
  @ApiProperty({ description: 'ID công ty sở hữu bố cục (layout)' })
  @Column({ type: 'uuid', nullable: true })
  companyId?: string;

  @ApiProperty({ description: 'Tên bố cục chia vùng màn hình' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @ApiProperty({
    description: 'Hướng hiển thị khuôn mẫu màn hình',
    enum: EOrientationTypeEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: EOrientationTypeEnum.LANDSCAPE.code,
  })
  orientation: string;

  @ApiProperty({
    description: 'Chiều rộng màn hình (px)',
  })
  @Column({ type: 'int', nullable: true, default: 1920 })
  width: number;

  @ApiProperty({
    description: 'Chiều cao màn hình (px)',
  })
  @Column({ type: 'int', nullable: true, default: 1080 })
  height: number;

  @ApiProperty({
    description: 'Toạ độ và kích thước các phần vùng chia dạng JSONB',
  })
  @Column({ type: 'jsonb', nullable: false })
  zonesJson: any;

  @ManyToOne(() => CompanyEntity, (company) => company.layouts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @OneToMany(() => PlaylistEntity, (playlist) => playlist.layout)
  playlists: PlaylistEntity[];
}
