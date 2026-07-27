import { Module } from '@nestjs/common';
import { LayoutRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { LayoutService } from './layout.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([LayoutRepository]),
    ActionLogModule,
  ],
  providers: [LayoutService],
  exports: [LayoutService],
})
export class LayoutModule {}
