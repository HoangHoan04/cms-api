import { Module } from '@nestjs/common';
import { LayoutRepository, PlaylistRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { PlaylistService } from './playlist.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      PlaylistRepository,
      LayoutRepository,
    ]),
    ActionLogModule,
  ],
  providers: [PlaylistService],
  exports: [PlaylistService],
})
export class PlaylistModule {}
