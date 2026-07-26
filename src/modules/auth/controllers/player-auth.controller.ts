import { Body, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefGet, DefPost } from '~/core/decorator';
import { UserDto } from '~/dto';
import { UpdatePasswordDto, UserLoginDto } from '../dto';
import { AuthPlayerService } from '../service/auth-player.service';

@ApiBearerAuth()
@ApiSecurity('tokenid')
@ApiTags('Player - Auth')
@DefController('auth')
export class UserAuthController {
  constructor(private readonly service: AuthPlayerService) {}

  @ApiOperation({ summary: 'Đăng nhập' })
  @ApiResponse({ status: 200 })
  @DefPost('login')
  async login(@Body() data: UserLoginDto, @Req() req: any) {
    const userAgent = req.headers['user-agent'];
    const tokenId = req.headers['tokenid'];
    return await this.service.login();
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Đổi mật khẩu tài khoản' })
  @ApiResponse({ status: 200 })
  @DefPost('update-password')
  async updatePassword(
    @Body() info: UpdatePasswordDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.updatePassword();
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Lấy thông tin user đăng nhập' })
  @ApiResponse({ status: 200 })
  @DefPost('get-info-user')
  async getInfoUser(@CurrentUser() user: UserDto, @Req() req: any) {
    return await this.service.getInfoUser(user);
  }

  @DefGet('get-token-id')
  async getTokenId() {
    return this.service.getTokenId();
  }

  @ApiOperation({ summary: 'Kiểm tra timezone' })
  @ApiResponse({ status: 200 })
  @DefPost('tz')
  async checkTZ() {
    return await this.service.checkTimeZone();
  }
}
