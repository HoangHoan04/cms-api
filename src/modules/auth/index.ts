import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { configEnv } from '~/config/env';
import { ChildModule } from '~/core/decorator';
import { UserRepository, UserTokenRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { JwtStrategy } from './jwt.strategy';
import { AuthAdminService } from './service/auth-admin.service';
import { AuthPlayerService } from './service/auth-player.service';

const { JWT_EXPIRY, JWT_SECRET } = configEnv();

@ChildModule({
  providers: [AuthAdminService, AuthPlayerService, JwtStrategy],
  controllers: [],
  exports: [AuthAdminService, AuthPlayerService],
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: JWT_EXPIRY as any },
    }),
    TypeOrmExModule.forCustomRepository([UserRepository, UserTokenRepository]),
  ],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
