import { Module } from '@nestjs/common';
import { ScreenResolutionRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { ScreenResolutionService } from './screen-resolution.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([ScreenResolutionRepository]),
    ActionLogModule,
  ],
  providers: [ScreenResolutionService],
  exports: [ScreenResolutionService],
})
export class ScreenResolutionModule {}
