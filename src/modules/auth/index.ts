import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { SessionManagerGuard } from '~/common/guards';
import { configEnv } from '~/config/env';
import { ChildModule } from '~/core/decorator';
import {
  BlockedDeviceRepository,
  DeviceRepository,
  UserRepository,
  UserTokenRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { DeviceJwtStrategy } from './device-jwt.strategy';
import { JwtStrategy } from './jwt.strategy';
import { AuthAdminService } from './service/auth-admin.service';
import { AuthPlayerService } from './service/auth-player.service';

const { JWT_EXPIRY, JWT_SECRET } = configEnv();

@ChildModule({
  providers: [
    AuthAdminService,
    AuthPlayerService,
    JwtStrategy,
    DeviceJwtStrategy,
    SessionManagerGuard,
  ],
  controllers: [],
  exports: [
    AuthAdminService,
    AuthPlayerService,
    SessionManagerGuard,
    JwtModule,
  ],
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: JWT_EXPIRY as any },
    }),
    TypeOrmExModule.forCustomRepository([
      UserRepository,
      UserTokenRepository,
      BlockedDeviceRepository,
      DeviceRepository,
    ]),
  ],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {}
}
