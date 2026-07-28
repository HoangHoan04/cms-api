import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AppReleaseRepository } from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { AppReleaseService } from './app-release.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([AppReleaseRepository]),
    ActionLogModule,
    JwtModule,
  ],
  providers: [AppReleaseService],
  exports: [AppReleaseService],
})
export class AppReleaseModule {}
