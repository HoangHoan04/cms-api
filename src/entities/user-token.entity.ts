import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { UserEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('user_tokens')
export class UserTokenEntity extends BaseEntity {
  @ApiProperty({ description: 'ID người dùng sở hữu token' })
  @Column({ type: 'uuid', nullable: false })
  userId: string;

  @ApiProperty({
    description: 'Hash của Access token đăng nhập',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  accessTokenHash?: string;

  @ApiProperty({
    description: 'Hash của Refresh token dùng để cấp lại access token',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  refreshTokenHash?: string;

  @ApiProperty({
    description: 'Địa chỉ IP tại thời điểm đăng nhập',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  ipAddress?: string;

  @ApiProperty({
    description: 'Loại thiết bị/client đăng nhập (web, mobile, ...)',
    required: false,
  })
  @Column({ type: 'varchar', length: 100, nullable: true })
  clientType?: string;

  @ApiProperty({
    description: 'Mã định danh phiên token (dùng để thu hồi/kiểm tra token)',
    required: false,
  })
  @Column({ type: 'varchar', length: 100, nullable: true })
  tokenId?: string;

  @ApiProperty({
    description: 'Ghi chú thêm về phiên đăng nhập',
    required: false,
  })
  @Column({ type: 'text', nullable: true })
  note?: string;

  @Column({ type: 'text', nullable: true })
  userAgent?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  browser?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  browserVersion?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  osVersion?: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  deviceType?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  country?: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  countryCode?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  region?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city?: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude?: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  timezone?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  isp?: string;

  @Column({ type: 'text', nullable: true })
  loginLocation?: string;

  @Column({ type: 'timestamptz', nullable: true })
  lastActiveAt?: Date;

  @ManyToOne(() => UserEntity, (user) => user.userTokens, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;
}
