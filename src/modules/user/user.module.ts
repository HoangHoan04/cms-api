import { Module } from '@nestjs/common';
import { UserRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmExModule.forCustomRepository([UserRepository])],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
