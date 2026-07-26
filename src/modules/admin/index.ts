import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ChildModule } from '~/core/decorator';
import { ActionLogController } from '../action-log/action-log.controller';
import { ActionLogModule } from '../action-log/action-log.module';
import { AuthModule } from '../auth';
import { AdminAuthController } from '../auth/controllers/admin-auth.controller';
import { BranchModule } from '../branch/branch.module';
import { BranchAdminController } from '../branch/controllers/branch-admin.controller';
import { CacheCustomModule } from '../cache';
import { CacheController } from '../cache/cache.controller';
import { CompanyModule } from '../company/company.module';
import { CompanyAdminController } from '../company/controllers/company-admin.controller';
import { PREFIX_MODULE } from '../config-module';
import { DepartmentAdminController } from '../department/controllers/department-admin.controller';
import { DepartmentModule } from '../department/department.module';
import { DeviceAdminController } from '../device/controllers/device-admin.controller';
import { DeviceGroupAdminController } from '../device-group/controllers/device-group-admin.controller';
import { DeviceGroupModule } from '../device-group/device-group.module';
import { DeviceModule } from '../device/device.module';
import { EmailModule } from '../email';
import { EmailController } from '../email/email.controller';
import { EmployeeAdminController } from '../employee/controllers/department-admin.controller';
import { EmployeeModule } from '../employee/employee.module';
import { FirebaseModule } from '../firebase';
import { FirebaseController } from '../firebase/firebase.controller';
import { RoleModule } from '../role/role.module';
import { RoleController } from '../role/role.controller';
import { UserController } from '../user/user.controller';
import { UserModule } from '../user/user.module';

@ChildModule({
  prefix: PREFIX_MODULE.admin,
  controllers: [
    AdminAuthController,
    EmailController,
    CacheController,
    FirebaseController,
    ActionLogController,
    CompanyAdminController,
    BranchAdminController,
    DepartmentAdminController,
    EmployeeAdminController,
    DeviceAdminController,
    DeviceGroupAdminController,
    RoleController,
    UserController,
  ],
  imports: [
    AuthModule,
    EmailModule,
    CacheCustomModule,
    FirebaseModule,
    ActionLogModule,
    CompanyModule,
    BranchModule,
    DepartmentModule,
    EmployeeModule,
    DeviceModule,
    DeviceGroupModule,
    RoleModule,
    UserModule,
  ],
  exports: [],
})
export class AdminModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
