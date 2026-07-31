import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import {
  BranchRepository,
  DeviceCommandRepository,
  DeviceContentSyncRepository,
  DeviceCredentialsRepository,
  DeviceHeartbeatRepository,
  DevicePairingCodeRepository,
  DeviceRepository,
  EmergencyBroadcastRepository,
  MediaRepository,
  PlaylistTargetRepository,
  ProofOfPlayRepository,
  RemoteScreenshotRepository,
} from '~/repositories';
import { TypeOrmExModule } from '~/typeorm';
import { ActionLogModule } from '../action-log/action-log.module';
import { SocketModule } from '../socket/socket.module';
import { UploadFileModule } from '../upload-file/upload-file.module';
import { ResolveContentCacheService } from '~/common/services/resolve-content-cache.service';
import { DeviceCronService } from './device-cron.service';
import { DeviceService } from './device.service';

@Module({
  imports: [
    TypeOrmExModule.forCustomRepository([
      DeviceRepository,
      DevicePairingCodeRepository,
      DeviceCredentialsRepository,
      DeviceHeartbeatRepository,
      DeviceCommandRepository,
      DeviceContentSyncRepository,
      ProofOfPlayRepository,
      PlaylistTargetRepository,
      EmergencyBroadcastRepository,
      BranchRepository,
      MediaRepository,
      RemoteScreenshotRepository,
    ]),
    ActionLogModule,
    JwtModule,
    UploadFileModule,
    SocketModule,
  ],
  providers: [DeviceService, DeviceCronService, ResolveContentCacheService],
  exports: [DeviceService, ResolveContentCacheService],
})
export class DeviceModule {}


