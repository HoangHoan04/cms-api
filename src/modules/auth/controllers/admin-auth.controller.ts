import { Body, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, SessionManagerGuard } from '~/common/guards';
import { getClientIp } from '~/core/helpers/request.helper';
import { CurrentUser, DefController, DefGet, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto } from '~/dto';
import { UserDto } from '~/dto/user.dto';
import { RoleService } from '~/modules/role/role.service';
import {
  AdminLoginDto,
  FilterSessionDto,
  LockDeviceDto,
  UnlockDeviceDto,
  UpdatePasswordDto,
  VerifySessionManagerPasswordDto,
} from '../dto';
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
    const ipAddress = getClientIp(req);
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
  async logout(@CurrentUser() user: UserDto, @Req() req: any) {
    const tokenId = req.headers['tokenid'] || '';
    return await this.service.logout(user, tokenId || undefined);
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
    @CurrentUser() _user: UserDto,
    @Body() body: PaginationDto<FilterSessionDto>,
    @Req() req: any,
  ) {
    const tokenId = req.headers['tokenid'] || '';
    return await this.service.paginationSessions(body, tokenId);
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('remove-user-token')
  async removeUserToken(@CurrentUser() user: UserDto, @Body() body: IdDto) {
    return await this.service.removeToken(user, body);
  }

  @DefGet('get-token-id')
  async getTokenId() {
    return { tokenId: this.service.getTokenId() };
  }

  @UseGuards(JwtAuthGuard)
  @DefPost('session-manager/verify-password')
  async verifySessionManagerPassword(
    @Body() body: VerifySessionManagerPasswordDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.verifySessionManagerPassword(
      body.password,
      user,
    );
  }

  @UseGuards(JwtAuthGuard, SessionManagerGuard)
  @ApiHeader({ name: 'x-session-manager-token', required: true })
  @DefPost('session-manager/pagination')
  async paginationSessions(
    @Body() body: PaginationDto<FilterSessionDto>,
    @Req() req: any,
  ) {
    const tokenId = req.headers['tokenid'] || '';
    return await this.service.paginationSessions(body, tokenId);
  }

  @UseGuards(JwtAuthGuard, SessionManagerGuard)
  @ApiHeader({ name: 'x-session-manager-token', required: true })
  @DefPost('session-manager/revoke')
  async revokeSession(@Body() body: IdDto) {
    return await this.service.revokeSession(body);
  }

  @UseGuards(JwtAuthGuard, SessionManagerGuard)
  @ApiHeader({ name: 'x-session-manager-token', required: true })
  @DefPost('session-manager/lock-device')
  async lockDevice(@Body() body: LockDeviceDto, @CurrentUser() user: UserDto) {
    return await this.service.lockDevice(body, user);
  }

  @UseGuards(JwtAuthGuard, SessionManagerGuard)
  @ApiHeader({ name: 'x-session-manager-token', required: true })
  @DefPost('session-manager/unlock-device')
  async unlockDevice(@Body() body: UnlockDeviceDto) {
    return await this.service.unlockDevice(body);
  }

  @UseGuards(JwtAuthGuard, SessionManagerGuard)
  @ApiHeader({ name: 'x-session-manager-token', required: true })
  @DefPost('clean-tokens')
  async cleanTokens() {
    return await this.service.cleanExpiredTokens();
  }
}
