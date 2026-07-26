import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ChildModule } from '~/core/decorator';
import { AuthModule } from '../auth';
import { PREFIX_MODULE } from '../config-module';

@ChildModule({
  prefix: PREFIX_MODULE.player,
  controllers: [],
  imports: [AuthModule],
  exports: [],
})
export class UserModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
