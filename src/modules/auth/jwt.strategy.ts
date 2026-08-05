import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { configEnv } from '~/config/env';
import SecurityHelper from '~/core/helpers/security.helper';
import { UserRepository, UserTokenRepository } from '~/repositories';

const { JWT_SECRET } = configEnv();

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userTokenRepository: UserTokenRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_SECRET,
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: any) {
    const user = await this.userRepository.findOne({
      where: { id: payload.sub, isDeleted: false },
    });
    if (!user) {
      throw new UnauthorizedException(
        'Không tìm thấy người dùng hoặc tài khoản đã bị khóa',
      );
    }

    const authHeader = req.headers.authorization || '';
    const rawToken = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : '';
    const headerTokenId = String(req.headers['tokenid'] || '');

    if (rawToken) {
      const activeTokens = await this.userTokenRepository.find({
        where: { userId: user.id, isDeleted: false },
      });

      let isValidSession = false;
      let matchedToken = null;
      for (const tokenEntity of activeTokens) {
        if (tokenEntity.accessTokenHash) {
          const isMatch = await SecurityHelper.compare(
            rawToken,
            tokenEntity.accessTokenHash,
          );
          if (isMatch) {
            isValidSession = true;
            matchedToken = tokenEntity;
            break;
          }
        }
      }

      if (activeTokens.length > 0 && !isValidSession) {
        throw new UnauthorizedException(
          'Phiên đăng nhập đã hết hạn hoặc bị thu hồi',
        );
      }

      if (matchedToken) {
        matchedToken.lastActiveAt = new Date();
        if (headerTokenId && !matchedToken.tokenId) {
          matchedToken.tokenId = headerTokenId;
        }
        await this.userTokenRepository.save(matchedToken);
      }
    }

    return user;
  }
}
