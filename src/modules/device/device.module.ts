import { Module } from '@nestjs/common';
import { DeviceRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { DeviceService } from './device.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([DeviceRepository]),
    ActionLogModule,
  ],
  providers: [DeviceService],
  exports: [DeviceService],
})
export class DeviceModule {}
