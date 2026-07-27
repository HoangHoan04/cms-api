import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ChildModule } from '~/core/decorator';
import { AuthModule } from '../auth';
import { PREFIX_MODULE } from '../config-module';
import { DevicePlayerController } from '../device/controllers/device-player.controller';
import { DeviceModule } from '../device/device.module';

@ChildModule({
  prefix: PREFIX_MODULE.player,
  controllers: [DevicePlayerController],
  imports: [AuthModule, DeviceModule],
  exports: [],
})
export class PlayerModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
