import { Module } from '@nestjs/common';
import { MediaRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { UploadFileModule } from '../upload-file/upload-file.module';
import { MediaService } from './media.service';
import { VideoOptimizeService } from './video-optimize.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([MediaRepository]),
    ActionLogModule,
    UploadFileModule,
  ],
  providers: [MediaService, VideoOptimizeService],
  exports: [MediaService],
})
export class MediaModule {}
