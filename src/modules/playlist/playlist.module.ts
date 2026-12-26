import { Module } from '@nestjs/common';
import {
  LayoutRepository,
  PlaylistRepository,
  UserRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { PlaylistService } from './playlist.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlaylistRepository,
      LayoutRepository,
      UserRepository,
    ]),
    ActionLogModule,
  ],
  providers: [PlaylistService],
  exports: [PlaylistService],
})
export class PlaylistModule {}
