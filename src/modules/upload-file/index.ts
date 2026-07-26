import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ChildModule } from '~/core/decorator';
import { PREFIX_MODULE } from '../config-module';
import { UploadFileService } from './upload-file.service';

@ChildModule({
  prefix: PREFIX_MODULE.upload,
  controllers: [],
  imports: [ConfigModule],
  providers: [UploadFileService],
  exports: [UploadFileService],
})
export class UploadFileModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
