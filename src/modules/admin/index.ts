import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ChildModule } from '~/core/decorator';
import { ActionLogController } from '../action-log/action-log.controller';
import { ActionLogModule } from '../action-log/action-log.module';
import { AppReleaseModule } from '../app-release/app-release.module';
import { AppReleaseAdminController } from '../app-release/controllers/app-release-admin.controller';
import { AuthModule } from '../auth';
import { AdminAuthController } from '../auth/controllers/admin-auth.controller';
import { BranchModule } from '../branch/branch.module';
import { BranchAdminController } from '../branch/controllers/branch-admin.controller';
import { CompanyModule } from '../company/company.module';
import { CompanyAdminController } from '../company/controllers/company-admin.controller';
import { PREFIX_MODULE } from '../config-module';
import { DepartmentAdminController } from '../department/controllers/department-admin.controller';
import { DepartmentModule } from '../department/department.module';
import { DeviceGroupAdminController } from '../device-group/controllers/device-group-admin.controller';
import { DeviceGroupModule } from '../device-group/device-group.module';
import { DeviceAdminController } from '../device/controllers/device-admin.controller';
import { DeviceModule } from '../device/device.module';
import { EmailModule } from '../email';
import { EmailController } from '../email/email.controller';
import { EmergencyBroadcastController } from '../emergency-broadcast/emergency-broadcast.controller';
import { EmergencyBroadcastModule } from '../emergency-broadcast/emergency-broadcast.module';
import { EmployeeAdminController } from '../employee/controllers/department-admin.controller';
import { EmployeeModule } from '../employee/employee.module';
import { LayoutAdminController } from '../layout/controllers/layout-admin.controller';
import { LayoutModule } from '../layout/layout.module';
import { MediaAdminController } from '../media/controllers/media-admin.controller';
import { MediaModule } from '../media/media.module';
import { PlaylistItemAdminController } from '../playlist-item/controllers/playlist-item-admin.controller';
import { PlaylistItemModule } from '../playlist-item/playlist-item.module';
import { PlaylistTargetAdminController } from '../playlist-target/controllers/playlist-target-admin.controller';
import { PlaylistTargetModule } from '../playlist-target/playlist-target.module';
import { PlaylistAdminController } from '../playlist/controllers/playlist-admin.controller';
import { PlaylistModule } from '../playlist/playlist.module';
import { ProofOfPlayController } from '../proof-of-play/proof-of-play.controller';
import { ProofOfPlayModule } from '../proof-of-play/proof-of-play.module';
import { RoleController } from '../role/role.controller';
import { RoleModule } from '../role/role.module';
import { ScreenResolutionAdminController } from '../screen-resolution/controllers/screen-resolution-admin.controller';
import { ScreenResolutionModule } from '../screen-resolution/screen-resolution.module';
import { TimeSlotAdminController } from '../time-slot/controllers/time-slot-admin.controller';
import { TimeSlotModule } from '../time-slot/time-slot.module';
import { DisplayAvailabilityController } from '../display-availability/display-availability.controller';
import { DisplayAvailabilityModule } from '../display-availability/display-availability.module';
import { UserController } from '../user/user.controller';
import { UserModule } from '../user/user.module';

@ChildModule({
  prefix: PREFIX_MODULE.admin,
  controllers: [
    AdminAuthController,
    EmailController,
    ActionLogController,
    AppReleaseAdminController,
    CompanyAdminController,
    BranchAdminController,
    DepartmentAdminController,
    EmployeeAdminController,
    DeviceAdminController,
    DeviceGroupAdminController,
    RoleController,
    ScreenResolutionAdminController,
    TimeSlotAdminController,
    UserController,
    MediaAdminController,
    LayoutAdminController,
    PlaylistAdminController,
    PlaylistItemAdminController,
    PlaylistTargetAdminController,
    EmergencyBroadcastController,
    ProofOfPlayController,
    DisplayAvailabilityController,
  ],
  imports: [
    AuthModule,
    EmailModule,
    ActionLogModule,
    AppReleaseModule,
    CompanyModule,
    BranchModule,
    DepartmentModule,
    EmployeeModule,
    DeviceModule,
    DeviceGroupModule,
    RoleModule,
    ScreenResolutionModule,
    TimeSlotModule,
    UserModule,
    MediaModule,
    LayoutModule,
    PlaylistModule,
    PlaylistItemModule,
    PlaylistTargetModule,
    EmergencyBroadcastModule,
    ProofOfPlayModule,
    DisplayAvailabilityModule,
  ],
  exports: [],
})
export class AdminModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
