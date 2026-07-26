import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ChildModule } from '~/core/decorator';
import { AuthModule } from '../auth';
import { UserAuthController } from '../auth/controllers/player-auth.controller';
import { PREFIX_MODULE } from '../config-module';

@ChildModule({
  prefix: PREFIX_MODULE.player,
  controllers: [UserAuthController],
  imports: [AuthModule],
  exports: [],
})
export class UserModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
