import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { configEnv } from '~/config/env';

const { KEY_SECRET } = configEnv();

@Injectable()
export class SessionManagerGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['x-session-manager-token'];

    if (!token) {
      throw new UnauthorizedException(
        'Yêu cầu xác thực mật khẩu quản lý phiên đăng nhập',
      );
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: KEY_SECRET,
      });
      if (payload.type !== 'session-manager') {
        throw new UnauthorizedException('Token quản lý phiên không hợp lệ');
      }
      return true;
    } catch {
      throw new UnauthorizedException(
        'Phiên quản lý đã hết hạn, vui lòng nhập lại mật khẩu',
      );
    }
  }
}
