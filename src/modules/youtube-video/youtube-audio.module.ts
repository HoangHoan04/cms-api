import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  PublicApiProvider,
  PythonYtDlpProvider,
  YoutubeDlExecProvider,
} from './providers';
import { YoutubeAudioService } from './youtube-audio.service';

@Module({
  imports: [ConfigModule, HttpModule],
  providers: [
    YoutubeDlExecProvider,
    PublicApiProvider,
    PythonYtDlpProvider,
    YoutubeAudioService,
  ],
  exports: [YoutubeAudioService],
})
export class YoutubeAudioModule {}
