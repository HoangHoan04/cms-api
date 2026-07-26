import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { UserDto } from '~/dto';
import { RoleService } from '~/modules/role/role.service';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly roleService: RoleService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user: UserDto = request.user;
    if (user.isAdmin) return true;

    const url = request.url;
    const method = request.method;

    const lstEnumFinalRole = await this.roleService.loadRoleFlattenByUser(
      user.id,
    );

    const foundRole = lstEnumFinalRole.find((role) => {
      const foundPathApi = role?.pathApis?.find((objPath) => {
        if (!objPath.controllerChild) return false;
        return (
          url.includes(objPath.controllerChild) && method == objPath.method
        );
      });
      return !!foundPathApi;
    });

    if (!foundRole) return true;

    if (!foundRole.checked) return false;

    return true;
  }
}
