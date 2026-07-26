import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { EOrientationTypeEnum } from '~/common/enums';
import { CompanyEntity, PlaylistEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('layouts')
export class LayoutEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'companyId' })
  companyId: string;

  @ApiProperty({ description: 'Tên bố cục chia vùng màn hình' })
  @Column({ type: 'varchar', length: 100, nullable: false, name: 'name' })
  name: string;

  @ApiProperty({
    description: 'Hướng hiển thị khuôn mẫu màn hình',
    enum: EOrientationTypeEnum,
  })
  @Column({
    type: 'varchar',
    length: 50,
    default: EOrientationTypeEnum.LANDSCAPE.code,
    name: 'orientation',
  })
  orientation: string;

  @ApiProperty({
    description: 'Tọa độ và kích thước các phân vùng chia dạng JSONB',
  })
  @Column({ type: 'jsonb', nullable: false, name: 'zonesJson' })
  zonesJson: any;

  // Relationships
  @ManyToOne(() => CompanyEntity, (company) => company.layouts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company: CompanyEntity;

  @OneToMany(() => PlaylistEntity, (playlist) => playlist.layout)
  playlists: PlaylistEntity[];
}
