import { Module } from '@nestjs/common';
import { MediaRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { MediaService } from './media.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([MediaRepository]),
    ActionLogModule,
  ],
  providers: [MediaService],
  exports: [MediaService],
})
export class MediaModule {}
