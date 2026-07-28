import { Module } from '@nestjs/common';
import {
  BranchRepository,
  DeviceCommandRepository,
  DeviceGroupRepository,
  DeviceRepository,
  EmergencyBroadcastRepository,
  MediaRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { EmergencyBroadcastController } from './emergency-broadcast.controller';
import { EmergencyBroadcastService } from './emergency-broadcast.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      EmergencyBroadcastRepository,
      MediaRepository,
      DeviceRepository,
      BranchRepository,
      DeviceGroupRepository,
      DeviceCommandRepository,
    ]),
    ActionLogModule,
  ],
  controllers: [EmergencyBroadcastController],
  providers: [EmergencyBroadcastService],
  exports: [EmergencyBroadcastService],
})
export class EmergencyBroadcastModule {}
