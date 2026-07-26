import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { UserEntity } from '.';
import { BaseEntity } from './base.entity';

@Entity('user_tokens')
export class UserTokenEntity extends BaseEntity {
  @Column({ type: 'uuid', nullable: false, name: 'userId' })
  userId: string;

  @Column({ type: 'text', nullable: true, name: 'accessToken' })
  accessToken?: string;

  @Column({ type: 'text', nullable: true, name: 'refreshToken' })
  refreshToken?: string;

  @Column({ type: 'text', nullable: true, name: 'ipAddress' })
  ipAddress?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'clientType' })
  clientType?: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'tokenId' })
  tokenId?: string;

  @Column({ type: 'text', nullable: true, name: 'note' })
  note?: string;

  // Relationships
  @ManyToOne(() => UserEntity, (user) => user.userTokens, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: UserEntity;
}
