import { Module } from '@nestjs/common';
import { TimeSlotRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { TimeSlotAdminController } from './controllers/time-slot-admin.controller';
import { TimeSlotService } from './time-slot.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([TimeSlotRepository]),
    ActionLogModule,
  ],
  controllers: [TimeSlotAdminController],
  providers: [TimeSlotService],
  exports: [TimeSlotService],
})
export class TimeSlotModule {}
