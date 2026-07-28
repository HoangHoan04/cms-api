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
import { UploadFileModule } from '../upload-file/upload-file.module';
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
  ],
  providers: [DeviceService],
  exports: [DeviceService],
})
export class DeviceModule {}
