import { Module } from '@nestjs/common';
import {
  BranchRepository,
  DeviceGroupRepository,
  DeviceRepository,
  PlaylistRepository,
  PlaylistTargetRepository,
  TimeSlotRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ResolveContentCacheService } from '~/common/services/resolve-content-cache.service';
import { ActionLogModule } from '../action-log/action-log.module';
import { SocketModule } from '../socket/socket.module';
import { PlaylistTargetService } from './playlist-target.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlaylistTargetRepository,
      PlaylistRepository,
      TimeSlotRepository,
      DeviceRepository,
      BranchRepository,
      DeviceGroupRepository,
    ]),
    ActionLogModule,
    SocketModule,
  ],
  providers: [PlaylistTargetService, ResolveContentCacheService],
  exports: [PlaylistTargetService],
})
export class PlaylistTargetModule {}
