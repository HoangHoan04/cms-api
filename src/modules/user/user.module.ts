import { Module } from '@nestjs/common';
import { UserRepository, UserRoleRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { UserService } from './user.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([UserRepository, UserRoleRepository]),
    ActionLogModule,
  ],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
