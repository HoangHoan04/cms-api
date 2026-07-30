import { Module } from '@nestjs/common';
import { BranchRepository, CompanyRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { BranchService } from './branch.service';
@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([BranchRepository, CompanyRepository]),
    ActionLogModule,
  ],
  providers: [BranchService],
  exports: [BranchService],
})
export class BranchModule {}
