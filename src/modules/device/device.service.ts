import
  {
    BadRequestException,
    Injectable,
    NotFoundException,
  } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { instanceToPlain } from 'class-transformer';
import * as crypto from 'crypto';
import moment from 'moment-timezone';
import { FindOptionsWhere, ILike, In } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import
  {
    EActionLogEnum,
    EApprovalStatusEnum,
    ECommandStatusEnum,
    EDeviceStatusEnum,
    EPairingStatusEnum,
    EPopStatusEnum,
    ESyncStatusEnum,
  } from '~/common/enums';
import { configEnv } from '~/config/env';
import SecurityHelper from '~/core/helpers/security.helper';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import
  {
    DeviceCommandEntity,
    DeviceContentSyncEntity,
    DeviceCredentialsEntity,
    DeviceEntity,
    DeviceHeartbeatEntity,
    DevicePairingCodeEntity,
    EmergencyBroadcastEntity,
    PlaylistTargetEntity,
    ProofOfPlayEntity,
  } from '~/entities';
import
  {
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
  } from '~/repositories';
import { generateOtp } from '~/utils';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import
  {
    AckCommandDto,
    ContentSyncReportDto,
    FilterDeviceDto,
    HeartbeatDto,
    PairDeviceDto,
    ProofOfPlayDto,
    RefreshDeviceTokenDto,
    RequestPairingCodeDto,
    SendCommandDto,
  } from './dto';

@Injectable()
export class DeviceService {
  constructor(
    private readonly repo: DeviceRepository,
    private readonly pairingRepo: DevicePairingCodeRepository,
    private readonly credRepo: DeviceCredentialsRepository,
    private readonly heartbeatRepo: DeviceHeartbeatRepository,
    private readonly commandRepo: DeviceCommandRepository,
    private readonly contentSyncRepo: DeviceContentSyncRepository,
    private readonly proofRepo: ProofOfPlayRepository,
    private readonly playlistTargetRepo: PlaylistTargetRepository,
    private readonly emergencyRepo: EmergencyBroadcastRepository,
    private readonly branchRepo: BranchRepository,
    private readonly mediaRepo: MediaRepository,
    private readonly actionLogService: ActionLogService,
    private readonly jwtService: JwtService,
  ) {}

  async requestPairingCode(dto: RequestPairingCodeDto) {
    const ttlSec = configEnv().PAIRING_CODE_TTL_SEC || 300;
    let code = generateOtp(6);
    let exists = await this.pairingRepo.findOne({ where: { code } });
    let attempts = 0;
    while (exists && attempts < 10) {
      code = generateOtp(6);
      exists = await this.pairingRepo.findOne({ where: { code } });
      attempts++;
    }

    const expiresAt = new Date(Date.now() + ttlSec * 1000);
    const pairing = new DevicePairingCodeEntity();
    pairing.id = uuidv4();
    pairing.code = code;
    pairing.deviceHintCode = dto.deviceHintCode;
    pairing.status = EPairingStatusEnum.PENDING.code;
    pairing.expiresAt = expiresAt;

    await this.pairingRepo.save(pairing);

    return {
      message: 'Tạo mã pairing thành công',
      data: { code, expiresAt },
    };
  }

  async getPairingStatus(code: string) {
    const pairing = await this.pairingRepo.findOne({
      where: { code },
      relations: { device: { credentials: true } },
    });
    if (!pairing) {
      throw new NotFoundException('Không tìm thấy mã pairing');
    }

    if (
      pairing.status === EPairingStatusEnum.PENDING.code &&
      pairing.expiresAt < new Date()
    ) {
      pairing.status = EPairingStatusEnum.EXPIRED.code;
      await this.pairingRepo.save(pairing);
    }

    const result: any = {
      status: pairing.status,
      expiresAt: pairing.expiresAt,
    };

    if (pairing.status === EPairingStatusEnum.USED.code && pairing.device) {
      result.deviceId = pairing.device.id;
      result.credentials = {
        accessToken: pairing.accessToken || null,
        refreshToken: pairing.refreshToken || null,
        tokenExpiresAt: pairing.device.credentials?.tokenExpiresAt || null,
      };
      if (pairing.accessToken || pairing.refreshToken) {
        pairing.accessToken = null;
        pairing.refreshToken = null;
        await this.pairingRepo.save(pairing);
      }
    }

    return { message: 'Thành công', data: result };
  }

  async pagination(data: PaginationDto<FilterDeviceDto>) {
    const whereCon: FindOptionsWhere<DeviceEntity> = {};
    if (data.where?.name !== undefined)
      whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where?.deviceCode !== undefined)
      whereCon.deviceCode = ILike(`%${data.where.deviceCode}%`);
    if (data.where?.branchId !== undefined)
      whereCon.branchId = data.where.branchId;
    if (data.where?.status !== undefined) whereCon.status = data.where.status;
    if ([true, false].includes(data.where?.isDeleted as boolean))
      whereCon.isDeleted = data.where?.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: { branch: true, deviceGroup: true },
      skip: data.skip,
      take: data.take,
      order: data.order || { createdAt: 'DESC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id },
      relations: { branch: true, deviceGroup: true, credentials: true },
    });
    if (!item) throw new NotFoundException('Không tìm thấy thiết bị');
    return { message: 'Thành công', data: item };
  }

  async pairDevice(dto: PairDeviceDto, user?: UserDto) {
    const pairing = await this.pairingRepo.findOne({
      where: { code: dto.code, status: EPairingStatusEnum.PENDING.code },
    });
    if (!pairing) {
      throw new BadRequestException(
        'Mã pairing không hợp lệ hoặc đã được sử dụng',
      );
    }
    if (pairing.expiresAt < new Date()) {
      pairing.status = EPairingStatusEnum.EXPIRED.code;
      await this.pairingRepo.save(pairing);
      throw new BadRequestException('Mã pairing đã hết hạn');
    }

    const branch = await this.branchRepo.findOne({
      where: { id: dto.branchId, isDeleted: false },
    });
    if (!branch) throw new NotFoundException('Không tìm thấy chi nhánh');

    const deviceCode = crypto.randomUUID();
    const device = new DeviceEntity();
    device.id = uuidv4();
    device.branchId = dto.branchId;
    device.name = dto.name;
    device.deviceCode = deviceCode;
    device.status = EDeviceStatusEnum.PENDING_ACTIVATION.code;
    device.createdAt = new Date();
    if (user) device.createdBy = user.id;

    await this.repo.save(device);

    const { JWT_DEVICE_SECRET, JWT_DEVICE_EXPIRY } = configEnv();
    const accessToken = this.jwtService.sign(
      { deviceId: device.id, type: 'access' },
      { secret: JWT_DEVICE_SECRET, expiresIn: JWT_DEVICE_EXPIRY as any },
    );
    const refreshToken = this.jwtService.sign(
      { deviceId: device.id, type: 'refresh' },
      { secret: JWT_DEVICE_SECRET, expiresIn: '365d' },
    );

    const cred = new DeviceCredentialsEntity();
    cred.id = uuidv4();
    cred.deviceId = device.id;
    cred.accessTokenHash = await SecurityHelper.hash(accessToken);
    cred.refreshTokenHash = await SecurityHelper.hash(refreshToken);
    cred.tokenExpiresAt = new Date(
      Date.now() + this.parseExpiry(JWT_DEVICE_EXPIRY || '365d'),
    );
    await this.credRepo.save(cred);

    pairing.status = EPairingStatusEnum.USED.code;
    pairing.deviceId = device.id;
    pairing.branchId = dto.branchId;
    pairing.usedAt = new Date();
    pairing.accessToken = accessToken;
    pairing.refreshToken = refreshToken;
    await this.pairingRepo.save(pairing);

    if (user) {
      const actionLogDto: ActionLogCreateDto = {
        functionId: device.id,
        functionType: 'DeviceEntity',
        actionType: EActionLogEnum.CREATE.code,
        createdByCode: user.id,
        createdByName: user.fullName || user.email,
        createdNote: `Nhân viên ${user.fullName} kết nối thiết bị: ${device.name}`,
        oldValue: null,
        newValue: instanceToPlain(device),
      };
      await this.actionLogService.create(actionLogDto);
    }

    return {
      message: 'Kết nối thiết bị thành công',
      data: {
        device,
        accessToken,
        refreshToken,
      },
    };
  }

  async refreshDeviceToken(dto: RefreshDeviceTokenDto) {
    const payload = this.jwtService.verify(dto.refreshToken, {
      secret: configEnv().JWT_DEVICE_SECRET,
      ignoreExpiration: false,
    });
    if (!payload?.deviceId || payload.type !== 'refresh') {
      throw new BadRequestException('Refresh token không hợp lệ');
    }

    const device = await this.repo.findOne({
      where: { id: payload.deviceId, isDeleted: false },
    });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const cred = await this.credRepo.findOne({
      where: { deviceId: device.id },
    });
    if (!cred) throw new NotFoundException('Không tìm thấy credentials');

    const isValidRefresh = await SecurityHelper.compare(
      dto.refreshToken,
      cred.refreshTokenHash,
    );
    if (!isValidRefresh) {
      throw new BadRequestException('Refresh token không hợp lệ');
    }

    const { JWT_DEVICE_SECRET, JWT_DEVICE_EXPIRY } = configEnv();
    const accessToken = this.jwtService.sign(
      { deviceId: device.id, type: 'access' },
      { secret: JWT_DEVICE_SECRET, expiresIn: JWT_DEVICE_EXPIRY as any },
    );
    const refreshToken = this.jwtService.sign(
      { deviceId: device.id, type: 'refresh' },
      { secret: JWT_DEVICE_SECRET, expiresIn: '365d' },
    );

    cred.accessTokenHash = await SecurityHelper.hash(accessToken);
    cred.refreshTokenHash = await SecurityHelper.hash(refreshToken);
    cred.tokenExpiresAt = new Date(
      Date.now() + this.parseExpiry(JWT_DEVICE_EXPIRY || '365d'),
    );
    cred.rotatedAt = new Date();
    cred.updatedAt = new Date();
    await this.credRepo.save(cred);

    return {
      message: 'Refresh token thành công',
      data: {
        accessToken,
        refreshToken,
        tokenExpiresAt: cred.tokenExpiresAt,
      },
    };
  }

  async toggleStatus(data: IdDto, user?: UserDto) {
    const device = await this.repo.findOne({ where: { id: data.id } });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const oldValue = instanceToPlain(device);
    const oldStatus = device.status;
    device.status =
      oldStatus === EDeviceStatusEnum.ONLINE.code
        ? EDeviceStatusEnum.OFFLINE.code
        : EDeviceStatusEnum.ONLINE.code;
    device.updatedAt = new Date();
    if (user) device.updatedBy = user.id;

    const saved = await this.repo.save(device);

    if (user) {
      const actionLogDto: ActionLogCreateDto = {
        functionId: device.id,
        functionType: 'DeviceEntity',
        actionType: EActionLogEnum.UPDATE.code,
        createdByCode: user.id,
        createdByName: user.fullName || user.email,
        createdNote: `Nhân viên ${user.fullName} đổi trạng thái thiết bị: ${device.name} từ ${oldStatus} sang ${device.status}`,
        oldValue,
        newValue: instanceToPlain(saved),
      };
      await this.actionLogService.create(actionLogDto);
    }

    return {
      message: 'Cập nhật trạng thái thành công',
      data: saved,
    };
  }

  async sendCommand(dto: SendCommandDto, user?: UserDto) {
    const device = await this.repo.findOne({
      where: { id: dto.deviceId, isDeleted: false },
    });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const cmd = new DeviceCommandEntity();
    cmd.id = uuidv4();
    cmd.deviceId = dto.deviceId;
    cmd.commandType = dto.commandType;
    cmd.payloadJson = dto.payloadJson ? JSON.parse(dto.payloadJson) : null;
    cmd.status = ECommandStatusEnum.PENDING.code;
    cmd.createdAt = new Date();
    if (user) cmd.createdBy = user.id;

    const saved = await this.commandRepo.save(cmd);

    if (user) {
      const actionLogDto: ActionLogCreateDto = {
        functionId: device.id,
        functionType: 'DeviceCommandEntity',
        actionType: EActionLogEnum.CREATE.code,
        createdByCode: user.id,
        createdByName: user.fullName || user.email,
        createdNote: `Nhân viên ${user.fullName} gửi lệnh ${dto.commandType} tới thiết bị: ${device.name}`,
        oldValue: null,
        newValue: instanceToPlain(saved),
      };
      await this.actionLogService.create(actionLogDto);
    }

    return {
      message: 'Gửi lệnh thành công',
      data: saved,
    };
  }

  async getHeartbeats(deviceId: string) {
    const device = await this.repo.findOne({ where: { id: deviceId } });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const list = await this.heartbeatRepo.find({
      where: { deviceId },
      order: { createdAt: 'DESC' },
      take: 100,
    });

    return { message: 'Thành công', data: list };
  }

  async recordHeartbeat(device: DeviceEntity, dto: HeartbeatDto) {
    const hb = new DeviceHeartbeatEntity();
    hb.id = uuidv4();
    hb.deviceId = device.id;
    hb.cpuUsage = dto.cpuUsage ?? undefined;
    hb.ramUsage = dto.ramUsage ?? undefined;
    hb.storageFreeMb = dto.storageFreeMb ?? undefined;
    hb.temperature = dto.temperature ?? undefined;
    hb.appVersion = dto.appVersion ?? undefined;
    hb.networkType = dto.networkType ?? undefined;
    hb.createdAt = new Date();

    await this.heartbeatRepo.save(hb);

    const updatePayload: Record<string, any> = {
      lastPingAt: new Date(),
      status: EDeviceStatusEnum.ONLINE.code,
      updatedAt: new Date(),
    };
    if (dto.appVersion) updatePayload.appVersion = dto.appVersion;
    if (dto.ipAddress) updatePayload.ipAddress = dto.ipAddress;
    if (dto.screenResolution)
      updatePayload.screenResolution = dto.screenResolution;

    await this.repo.update({ id: device.id }, updatePayload);

    return { message: 'Heartbeat ghi nhận thành công' };
  }

  async pollCommands(device: DeviceEntity) {
    const pending = await this.commandRepo.find({
      where: { deviceId: device.id, status: ECommandStatusEnum.PENDING.code },
      order: { createdAt: 'ASC' },
    });

    if (pending.length > 0) {
      await this.commandRepo.update(
        {
          id: In(pending.map((c) => c.id)),
          status: ECommandStatusEnum.PENDING.code,
        },
        { status: ECommandStatusEnum.SENT.code, sentAt: new Date() },
      );
    }

    return { data: pending };
  }

  async ackCommand(commandId: string, dto: AckCommandDto) {
    const cmd = await this.commandRepo.findOne({
      where: { id: commandId },
    });
    if (!cmd) throw new NotFoundException('Không tìm thấy lệnh');

    cmd.status = dto.status;
    cmd.failedReason = dto.failedReason ?? null;
    cmd.ackedAt = new Date();
    cmd.updatedAt = new Date();

    await this.commandRepo.save(cmd);

    return { message: 'Ack lệnh thành công', data: cmd };
  }

  async resolveContent(device: DeviceEntity) {
    const branch = await this.branchRepo.findOne({
      where: { id: device.branchId },
    });
    const timezone = branch?.timezone || 'Asia/Ho_Chi_Minh';
    const now = moment().tz(timezone);

    const emergencyWhere: FindOptionsWhere<EmergencyBroadcastEntity>[] = [
      { deviceId: device.id },
    ];
    if (device.branchId) {
      emergencyWhere.push({ branchId: device.branchId });
    }
    if (device.groupId) {
      emergencyWhere.push({ deviceGroupId: device.groupId });
    }

    const emergencies = await this.emergencyRepo.find({
      where: emergencyWhere,
      relations: { media: true },
    });

    const activeEmergency = emergencies.find(
      (e) =>
        e.isActive &&
        moment(e.startsAt).tz(timezone).isSameOrBefore(now) &&
        moment(e.expiresAt).tz(timezone).isAfter(now),
    );

    if (activeEmergency) {
      return {
        message: 'Thành công',
        data: {
          type: 'EMERGENCY',
          emergency: activeEmergency,
        },
      };
    }

    const targetWhere: FindOptionsWhere<PlaylistTargetEntity>[] = [
      { deviceId: device.id },
    ];
    if (device.branchId) {
      targetWhere.push({ branchId: device.branchId });
    }
    if (device.groupId) {
      targetWhere.push({ deviceGroupId: device.groupId });
    }

    const targets = await this.playlistTargetRepo.find({
      where: targetWhere,
      relations: { playlist: { layout: true, playlistItems: { media: true } } },
    });

    const validTargets = targets.filter((t) =>
      this.isPlaylistTargetActive(t, timezone),
    );

    if (validTargets.length === 0) {
      return { message: 'Thành công', data: { type: 'NONE' } };
    }

    validTargets.sort((a, b) => b.priority - a.priority);
    const chosen = validTargets[0];
    const playlist = chosen.playlist;
    if (!playlist) {
      return { message: 'Thành công', data: { type: 'NONE' } };
    }

    const items = (playlist.playlistItems || []).map((item) => ({
      id: item.id,
      mediaId: item.mediaId,
      zoneId: item.zoneId,
      sortOrder: item.sortOrder,
      displayDuration: item.displayDuration,
      media: item.media
        ? {
            id: item.media.id,
            fileUrl: item.media.fileUrl,
            fileType: item.media.fileType,
            checksum: item.media.checksum,
          }
        : null,
    }));

    return {
      message: 'Thành công',
      data: {
        type: 'PLAYLIST',
        layout: playlist.layout || null,
        playlist: {
          id: playlist.id,
          layoutId: playlist.layoutId,
          name: playlist.name,
          approvalStatus: playlist.approvalStatus,
          items,
        },
      },
    };
  }

  async reportContentSync(device: DeviceEntity, dto: ContentSyncReportDto) {
    const media = await this.mediaRepo.findOne({
      where: { id: dto.mediaId },
    });
    if (!media) throw new NotFoundException('Không tìm thấy media');

    let sync = await this.contentSyncRepo.findOne({
      where: { deviceId: device.id, mediaId: dto.mediaId },
    });

    if (!sync) {
      sync = new DeviceContentSyncEntity();
      sync.id = uuidv4();
      sync.deviceId = device.id;
      sync.mediaId = dto.mediaId;
    }

    sync.localChecksum = dto.localChecksum ?? null;
    sync.syncStatus = dto.status;
    sync.failedReason = dto.failedReason ?? null;
    if (dto.status === ESyncStatusEnum.SYNCED.code) {
      sync.syncedAt = new Date();
    }
    sync.updatedAt = new Date();

    await this.contentSyncRepo.save(sync);

    return { message: 'Báo cáo đồng bộ thành công', data: sync };
  }

  async recordProofOfPlay(device: DeviceEntity, dto: ProofOfPlayDto) {
    const pop = new ProofOfPlayEntity();
    pop.id = uuidv4();
    pop.deviceId = device.id;
    pop.mediaId = dto.mediaId;
    pop.playlistId = dto.playlistId ?? null;
    pop.playedAt = new Date(dto.playedAt);
    pop.durationServed = dto.durationServed;
    pop.status = dto.status || EPopStatusEnum.SUCCESS.code;
    pop.createdAt = new Date();

    await this.proofRepo.save(pop);

    return { message: 'Ghi nhận proof of play thành công', data: pop };
  }


  private isPlaylistTargetActive(
    target: PlaylistTargetEntity,
    timezone: string,
  ) {
    if (!target.isActive) return false;
    if (!target.playlist) return false;
    if (target.playlist.approvalStatus !== EApprovalStatusEnum.APPROVED.code)
      return false;
    if (!target.startDate || !target.endDate) return false;

    const now = moment().tz(timezone || 'Asia/Ho_Chi_Minh');
    const startDate = moment(target.startDate)
      .tz(timezone || 'Asia/Ho_Chi_Minh')
      .startOf('day');
    const endDate = moment(target.endDate)
      .tz(timezone || 'Asia/Ho_Chi_Minh')
      .endOf('day');
    if (!now.isBetween(startDate, endDate, undefined, '[]')) return false;

    const safeStartTime = target.startTime || '00:00:00';
    const safeEndTime = target.endTime || '23:59:59';
    const [startHour, startMinute, startSecond = 0] = safeStartTime
      .split(':')
      .map(Number);
    const [endHour, endMinute, endSecond = 0] = safeEndTime
      .split(':')
      .map(Number);
    const startTime = now.clone().set({
      hour: startHour,
      minute: startMinute,
      second: startSecond,
      millisecond: 0,
    });
    const endTime = now.clone().set({
      hour: endHour,
      minute: endMinute,
      second: endSecond,
      millisecond: 0,
    });
    if (!now.isBetween(startTime, endTime, undefined, '[]')) return false;

    const repeatDays = (target.repeatDays || '')
      .split(',')
      .map((d) => Number(d.trim()))
      .filter((d) => !isNaN(d));
    if (repeatDays.length > 0 && !repeatDays.includes(now.day())) return false;

    return true;
  }

  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) return 365 * 24 * 60 * 60 * 1000;
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return value * (multipliers[unit] || multipliers.d);
  }
}
