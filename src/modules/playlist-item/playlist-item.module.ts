import { Module } from '@nestjs/common';
import {
  LayoutRepository,
  MediaRepository,
  PlaylistItemRepository,
  PlaylistRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { PlaylistItemService } from './playlist-item.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlaylistItemRepository,
      PlaylistRepository,
      LayoutRepository,
      MediaRepository,
    ]),
    ActionLogModule,
  ],
  providers: [PlaylistItemService],
  exports: [PlaylistItemService],
})
export class PlaylistItemModule {}
