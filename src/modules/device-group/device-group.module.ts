import { Module } from '@nestjs/common';
import { DeviceGroupRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { DeviceGroupService } from './device-group.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([DeviceGroupRepository]),
    ActionLogModule,
  ],
  providers: [DeviceGroupService],
  exports: [DeviceGroupService],
})
export class DeviceGroupModule {}
