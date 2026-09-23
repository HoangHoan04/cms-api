import { Module } from '@nestjs/common';
import {
  BranchRepository,
  DeviceGroupRepository,
  DeviceHeartbeatRepository,
  DeviceRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { DisplayAvailabilityController } from './display-availability.controller';
import { DisplayAvailabilityService } from './display-availability.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      DeviceRepository,
      DeviceHeartbeatRepository,
      BranchRepository,
      DeviceGroupRepository,
    ]),
  ],
  controllers: [DisplayAvailabilityController],
  providers: [DisplayAvailabilityService],
  exports: [DisplayAvailabilityService],
})
export class DisplayAvailabilityModule {}
