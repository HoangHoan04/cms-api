import { Repository } from 'typeorm';
import {
  ActionLogEntity,
  BlockedDeviceEntity,
  AppReleaseEntity,
  BranchEntity,
  CompanyEntity,
  DepartmentEntity,
  DeviceCommandEntity,
  DeviceContentSyncEntity,
  DeviceCredentialsEntity,
  DeviceEntity,
  DeviceGroupEntity,
  DeviceHeartbeatEntity,
  DevicePairingCodeEntity,
  EmergencyBroadcastEntity,
  EmployeeEntity,
  LayoutEntity,
  MediaEntity,
  PlaylistEntity,
  PlaylistItemEntity,
  PlaylistTargetEntity,
  ProofOfPlayEntity,
  RemoteScreenshotEntity,
  RoleEntity,
  ScreenResolutionEntity,
  TimeSlotEntity,
  UserEntity,
  UserRoleEntity,
  UserTokenEntity,
} from '~/entities';
import { CustomRepository } from '~/typeorm';

@CustomRepository(ActionLogEntity)
export class ActionLogRepository extends Repository<ActionLogEntity> {}

@CustomRepository(BlockedDeviceEntity)
export class BlockedDeviceRepository extends Repository<BlockedDeviceEntity> {}

@CustomRepository(AppReleaseEntity)
export class AppReleaseRepository extends Repository<AppReleaseEntity> {}

@CustomRepository(BranchEntity)
export class BranchRepository extends Repository<BranchEntity> {}

@CustomRepository(CompanyEntity)
export class CompanyRepository extends Repository<CompanyEntity> {}

@CustomRepository(DepartmentEntity)
export class DepartmentRepository extends Repository<DepartmentEntity> {}

@CustomRepository(EmployeeEntity)
export class EmployeeRepository extends Repository<EmployeeEntity> {}

@CustomRepository(DeviceCommandEntity)
export class DeviceCommandRepository extends Repository<DeviceCommandEntity> {}

@CustomRepository(DeviceContentSyncEntity)
export class DeviceContentSyncRepository extends Repository<DeviceContentSyncEntity> {}

@CustomRepository(DeviceCredentialsEntity)
export class DeviceCredentialsRepository extends Repository<DeviceCredentialsEntity> {}

@CustomRepository(DeviceGroupEntity)
export class DeviceGroupRepository extends Repository<DeviceGroupEntity> {}

@CustomRepository(DeviceHeartbeatEntity)
export class DeviceHeartbeatRepository extends Repository<DeviceHeartbeatEntity> {}

@CustomRepository(DevicePairingCodeEntity)
export class DevicePairingCodeRepository extends Repository<DevicePairingCodeEntity> {}

@CustomRepository(DeviceEntity)
export class DeviceRepository extends Repository<DeviceEntity> {}

@CustomRepository(EmergencyBroadcastEntity)
export class EmergencyBroadcastRepository extends Repository<EmergencyBroadcastEntity> {}

@CustomRepository(LayoutEntity)
export class LayoutRepository extends Repository<LayoutEntity> {}

@CustomRepository(MediaEntity)
export class MediaRepository extends Repository<MediaEntity> {}

@CustomRepository(PlaylistItemEntity)
export class PlaylistItemRepository extends Repository<PlaylistItemEntity> {}

@CustomRepository(PlaylistTargetEntity)
export class PlaylistTargetRepository extends Repository<PlaylistTargetEntity> {}

@CustomRepository(PlaylistEntity)
export class PlaylistRepository extends Repository<PlaylistEntity> {}

@CustomRepository(ProofOfPlayEntity)
export class ProofOfPlayRepository extends Repository<ProofOfPlayEntity> {}

@CustomRepository(RemoteScreenshotEntity)
export class RemoteScreenshotRepository extends Repository<RemoteScreenshotEntity> {}

@CustomRepository(ScreenResolutionEntity)
export class ScreenResolutionRepository extends Repository<ScreenResolutionEntity> {}

@CustomRepository(TimeSlotEntity)
export class TimeSlotRepository extends Repository<TimeSlotEntity> {}

@CustomRepository(RoleEntity)
export class RoleRepository extends Repository<RoleEntity> {}

@CustomRepository(UserRoleEntity)
export class UserRoleRepository extends Repository<UserRoleEntity> {}

@CustomRepository(UserTokenEntity)
export class UserTokenRepository extends Repository<UserTokenEntity> {}

@CustomRepository(UserEntity)
export class UserRepository extends Repository<UserEntity> {}
