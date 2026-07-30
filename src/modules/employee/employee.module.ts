import { Module } from '@nestjs/common';
import {
  EmployeeRepository,
  UserRepository,
  CompanyRepository,
  BranchRepository,
  DepartmentRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { EmployeeService } from './employee.service';
@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      EmployeeRepository,
      UserRepository,
      CompanyRepository,
      BranchRepository,
      DepartmentRepository,
    ]),
    ActionLogModule,
  ],
  providers: [EmployeeService],
  exports: [EmployeeService],
})
export class EmployeeModule {}
