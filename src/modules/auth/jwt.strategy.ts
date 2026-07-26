import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { configEnv } from '~/config/env';
import { UserRepository } from '~/repositories';

const { JWT_SECRET } = configEnv();

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly userRepository: UserRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
    });
  }

  /** Xác thực token jwt */
  async validate(payload: any) {
    const user = await this.userRepository.findOne({
      where: { id: payload.sub, isDeleted: false },
    });
    if (!user) {
      throw new UnauthorizedException('Không tìm thấy người dùng hoặc tài khoản đã bị khóa');
    }
    return user;
  }
}
