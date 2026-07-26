import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { PermissionGuard } from '~/common/guards/permission';
import { ChildModule } from '~/core/decorator';
import {
  EmployeeRepository,
  RoleRepository,
  UserRepository,
  UserRoleRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { RoleService } from './role.service';

@ChildModule({
  providers: [RoleService, PermissionGuard],
  exports: [RoleService, PermissionGuard],
  imports: [
    TypeOrmExModule.forCustomRepository([
      EmployeeRepository,
      RoleRepository,
      UserRepository,
      UserRoleRepository,
    ]),
    ActionLogModule,
  ],
})
export class RoleModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
