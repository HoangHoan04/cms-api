import { Module } from '@nestjs/common';
import {
  BranchRepository,
  DeviceGroupRepository,
  DeviceRepository,
  LayoutRepository,
  MediaRepository,
  PlaylistItemRepository,
  PlaylistRepository,
  PlaylistTargetRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { PlaylistItemService } from './playlist-item.service';
import { PlaylistService } from './playlist.service';
import { PlaylistTargetService } from './playlist-target.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlaylistRepository,
      PlaylistItemRepository,
      PlaylistTargetRepository,
      LayoutRepository,
      MediaRepository,
      DeviceRepository,
      BranchRepository,
      DeviceGroupRepository,
    ]),
    ActionLogModule,
  ],
  providers: [PlaylistService, PlaylistItemService, PlaylistTargetService],
  exports: [PlaylistService, PlaylistItemService, PlaylistTargetService],
})
export class PlaylistModule {}
