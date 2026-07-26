import { Module } from '@nestjs/common';
import { CompanyRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { CompanyService } from './company.service';
@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([CompanyRepository]),
    ActionLogModule,
  ],
  providers: [CompanyService],
  exports: [CompanyService],
})
export class CompanyModule {}
