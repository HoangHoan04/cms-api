import { Module } from '@nestjs/common';
import { DepartmentRepository, CompanyRepository, BranchRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { DepartmentService } from './department.service';
@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([DepartmentRepository, CompanyRepository, BranchRepository]),
    ActionLogModule,
  ],
  providers: [DepartmentService],
  exports: [DepartmentService],
})
export class DepartmentModule {}
