import { Body, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefGet, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto } from '~/dto';
import { UserDto } from '~/dto/user.dto';
import { RoleService } from '~/modules/role/role.service';
import { AdminLoginDto, UpdatePasswordDto } from '../dto';
import { AuthAdminService } from '../service/auth-admin.service';

@ApiBearerAuth()
@ApiSecurity('tokenid')
@ApiTags('Admin - Auth')
@DefController('auth')
export class AdminAuthController {
  constructor(
    private readonly service: AuthAdminService,
    private readonly roleService: RoleService,
  ) {}

  @DefPost('login')
  async login(@Body() data: AdminLoginDto, @Req() req: any) {
    const userAgent = req.headers['user-agent'] || '';
    const tokenId = req.headers['tokenid'] || '';
    const ipAddress = req.ip || req.connection?.remoteAddress || '';
    const result = await this.service.login(
      data,
      userAgent,
      tokenId,
      ipAddress,
    );
    const lstPermission = await this.roleService.loadRoleFlattenByUser(
      result.user.id,
    );
    return { ...result, lstPermission };
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('get-info-user')
  async getInfoUser(@CurrentUser() user: UserDto) {
    const result = await this.service.getInfoUser(user);
    const lstPermission = await this.roleService.loadRoleFlattenByUser(user.id);
    return { ...result, lstPermission };
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('me')
  async me(@CurrentUser() user: UserDto) {
    const result = await this.service.getInfoUser(user);
    const lstPermission = await this.roleService.loadRoleFlattenByUser(user.id);
    return { ...result, lstPermission };
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('logout')
  async logout(@CurrentUser() user: UserDto) {
    return await this.service.logout(user);
  }

  @DefPost('refresh-token')
  async refreshToken(@Body() body: { refreshToken: string }) {
    return await this.service.refreshToken(body);
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('update-password')
  async updatePassword(
    @Body() info: UpdatePasswordDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.updatePassword(info, user);
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('change-password')
  async changePassword(
    @Body() info: UpdatePasswordDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.updatePassword(info, user);
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('pagination-user-token')
  async paginationUserToken(
    @CurrentUser() user: UserDto,
    @Body() body: PaginationDto<any>,
  ) {
    return await this.service.paginationUserToken(body);
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('remove-user-token')
  async removeUserToken(@CurrentUser() user: UserDto, @Body() body: IdDto) {
    return await this.service.removeToken(user, body);
  }

  @DefGet('get-token-id')
  async getTokenId() {
    return this.service.getTokenId();
  }
}
