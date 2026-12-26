import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike, In, MoreThan } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  EActionLogEnum,
  ECommandStatusEnum,
  ECommandTypeEnum,
  EDeviceStatusEnum,
  EPairingStatusEnum,
  EPopStatusEnum,
  ESyncStatusEnum,
  ETargetTypeEnum,
} from '~/common/enums';
import {
  getDeviceTimezone,
  getTimeSlotEndAt,
  isPlaylistTargetActive,
  targetMatchesDevice,
} from '~/common/helpers/playlist-target.helper';
import { ResolveContentCacheService } from '~/common/services/resolve-content-cache.service';
import { configEnv } from '~/config/env';
import SecurityHelper from '~/core/helpers/security.helper';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  DeviceCommandEntity,
  DeviceContentSyncEntity,
  DeviceCredentialsEntity,
  DeviceEntity,
  DeviceHeartbeatEntity,
  DevicePairingCodeEntity,
  EmergencyBroadcastEntity,
  PlaylistTargetEntity,
  ProofOfPlayEntity,
  RemoteScreenshotEntity,
} from '~/entities';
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
import { generateOtp } from '~/utils';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import { SocketGatewayService } from '../socket/socket.service';
import { UploadFileService } from '../upload-file/upload-file.service';
import {
  AckCommandDto,
  ContentSyncReportDto,
  FilterDeviceDto,
  HeartbeatDto,
  PairDeviceDto,
  ProofOfPlayDto,
  RefreshDeviceTokenDto,
  RequestPairingCodeDto,
  SendCommandDto,
  UpdateDeviceDto,
  UploadScreenshotDto,
} from './dto';

@Injectable()
export class DeviceService {
  private readonly logger = new Logger(DeviceService.name);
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
    private readonly screenshotRepo: RemoteScreenshotRepository,
    private readonly actionLogService: ActionLogService,
    private readonly jwtService: JwtService,
    private readonly uploadFileService: UploadFileService,
    private readonly socketService: SocketGatewayService,
    private readonly resolveContentCache: ResolveContentCacheService,
  ) {}

  async requestPairingCode(dto: RequestPairingCodeDto, clientIp?: string) {
    const ttlSec = configEnv().PAIRING_CODE_TTL_SEC || 300;

    if (dto.deviceHintCode) {
      const active = await this.pairingRepo.findOne({
        where: {
          deviceHintCode: dto.deviceHintCode,
          status: EPairingStatusEnum.PENDING.code,
          expiresAt: MoreThan(new Date()),
        },
      });
      if (active) {
        if (clientIp && active.ipAddress !== clientIp) {
          active.ipAddress = clientIp;
          await this.pairingRepo.save(active);
        }
        return {
          message: 'Tái sử dụng mã pairing hiện tại',
          data: {
            code: active.code,
            expiresAt: active.expiresAt,
            ttlSec: Math.max(
              0,
              Math.floor((active.expiresAt.getTime() - Date.now()) / 1000),
            ),
          },
        };
      }
    }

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
    pairing.osType = dto.osType;
    pairing.status = EPairingStatusEnum.PENDING.code;
    pairing.expiresAt = expiresAt;
    if (clientIp) {
      pairing.ipAddress = clientIp;
    }

    await this.pairingRepo.save(pairing);

    return {
      message: 'Tạo mã pairing thành công',
      data: { code, expiresAt, ttlSec },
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
    if (data.where?.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where?.deviceCode)
      whereCon.deviceCode = ILike(`%${data.where.deviceCode}%`);
    if (data.where?.branchId !== undefined)
      whereCon.branchId = data.where.branchId;
    if (data.where?.groupId) whereCon.groupId = data.where.groupId;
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
    const screenshots = await this.loadLatestScreenshots(list.map((d) => d.id));

    return {
      data: list.map((d) => ({
        ...d,
        latestScreenshot: screenshots.get(d.id) ?? null,
      })),
      total,
    };
  }

  /** Ảnh chụp mới nhất của từng thiết bị, lấy bằng một truy vấn */
  private async loadLatestScreenshots(deviceIds: string[]) {
    if (!deviceIds.length) return new Map<string, RemoteScreenshotEntity>();
    const list = await this.screenshotRepo
      .createQueryBuilder('s')
      .distinctOn(['s.deviceId'])
      .where('s.deviceId IN (:...deviceIds)', { deviceIds })
      .andWhere('s.isDeleted = false')
      .orderBy('s.deviceId')
      .addOrderBy('s.createdAt', 'DESC')
      .getMany();
    return new Map(list.map((s) => [s.deviceId, s]));
  }

  async selectBox() {
    const list = await this.repo.find({
      where: { isDeleted: false, status: EDeviceStatusEnum.ONLINE.code },
      select: {
        id: true,
        name: true,
        deviceCode: true,
      },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id },
      relations: {
        branch: true,
        deviceGroup: true,
        credentials: true,
        screenResolutions: true,
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy thiết bị');

    const latestScreenshot = await this.screenshotRepo.findOne({
      where: { deviceId: item.id },
      order: { createdAt: 'DESC' },
    });

    return {
      message: 'Thành công',
      data: this.buildDeviceDetail(item, latestScreenshot),
    };
  }

  async update(dto: UpdateDeviceDto, user?: UserDto) {
    const device = await this.repo.findOne({ where: { id: dto.id } });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const oldValue = instanceToPlain(device);
    const editableFields: (keyof UpdateDeviceDto)[] = [
      'name',
      'description',
      'screenType',
      'orientation',
      'timezone',
      'language',
      'defaultInterleave',
      'emailAlertsEnabled',
      'alertEmails',
      'screenConfig',
      'isSupported',
      'isOutdoor',
      'customId',
      'groupId',
    ];

    for (const field of editableFields) {
      if (dto[field] !== undefined) {
        (device as any)[field] = dto[field];
      }
    }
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
        createdNote: `Nhân viên ${user.fullName} cập nhật thiết bị: ${device.name}`,
        oldValue,
        newValue: instanceToPlain(saved),
      };
      await this.actionLogService.create(actionLogDto);
    }

    return {
      message: 'Cập nhật thiết bị thành công',
      data: saved,
    };
  }

  async getCommands(deviceId: string) {
    const device = await this.repo.findOne({ where: { id: deviceId } });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const list = await this.commandRepo.find({
      where: { deviceId },
      order: { createdAt: 'DESC' },
      take: 50,
    });

    return { message: 'Thành công', data: list };
  }

  async getScreenshots(deviceId: string) {
    const device = await this.repo.findOne({ where: { id: deviceId } });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const list = await this.screenshotRepo.find({
      where: { deviceId },
      order: { createdAt: 'DESC' },
      take: 20,
    });

    return { message: 'Thành công', data: list };
  }

  async saveScreenshot(device: DeviceEntity, dto: UploadScreenshotDto) {
    const mimeMatch = dto.imageBase64.match(/^data:(image\/[\w+.-]+);base64,/);
    const mime = mimeMatch?.[1] || 'image/jpeg';
    const ext = mime.includes('png') ? 'png' : 'jpg';
    const base64 = dto.imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    const file = {
      buffer,
      originalname: `screenshot-${device.id}-${Date.now()}.${ext}`,
      mimetype: mime,
      size: buffer.length,
    } as Express.Multer.File;

    let imageUrl = dto.imageBase64;
    try {
      const uploaded = await this.uploadFileService.uploadImage(
        file,
        'device-screenshots',
      );
      imageUrl = uploaded.fileUrl;
    } catch {
      //! Fallback: lưu data URL nếu upload thất bại (dev/local)
    }

    const screenshot = new RemoteScreenshotEntity();
    screenshot.id = uuidv4();
    screenshot.deviceId = device.id;
    screenshot.imageUrl = imageUrl;
    screenshot.createdAt = new Date();

    const saved = await this.screenshotRepo.save(screenshot);
    return { message: 'Lưu ảnh chụp màn hình thành công', data: saved };
  }

  private buildDeviceDetail(
    device: DeviceEntity,
    latestScreenshot?: RemoteScreenshotEntity | null,
  ) {
    const ramEmptyPercent = null;

    return {
      ...instanceToPlain(device),
      address: device.branch?.address || null,
      effectiveTimezone: device.timezone || device.branch?.timezone || null,
      isAuthenticated: !!device.credentials,
      isLoggedIn:
        device.status === EDeviceStatusEnum.ONLINE.code && !!device.credentials,
      ramEmptyPercent,
      screenSize:
        device.screenWidth && device.screenHeight
          ? `${device.screenWidth}x${device.screenHeight}`
          : device.screenResolutions?.[0]?.resolution || null,
      latestScreenshot: latestScreenshot || null,
    };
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

    const deviceCode = uuidv4();
    const device = new DeviceEntity();
    device.id = uuidv4();
    device.branchId = dto.branchId;
    device.name = dto.name;
    device.deviceCode = deviceCode;
    device.osType = pairing.osType;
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

    try {
      if (pairing.deviceHintCode) {
        this.socketService.sendDevicePairedNotify(pairing.deviceHintCode, {
          deviceId: device.id,
          accessToken,
          refreshToken,
          tokenExpiresAt: cred.tokenExpiresAt,
        });
      }
    } catch (socketErr) {
      this.logger.error(
        `Không thể gửi sự kiện socket paired: ${(socketErr as Error).message}`,
      );
    }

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

  async discoverLocalDevices(clientIp: string) {
    const thresholdTime = new Date();
    const activePairings = await this.pairingRepo.find({
      where: {
        status: EPairingStatusEnum.PENDING.code,
        expiresAt: MoreThan(thresholdTime),
        ipAddress: clientIp,
      },
      select: {
        id: true,
        deviceHintCode: true,
        osType: true,
        expiresAt: true,
        createdAt: true,
      },
      order: { createdAt: 'DESC' },
    });

    return {
      message: 'Tìm thấy các thiết bị trong mạng local',
      data: activePairings,
    };
  }

  async refreshDeviceToken(dto: RefreshDeviceTokenDto) {
    let payload: { deviceId?: string; type?: string };
    try {
      payload = this.jwtService.verify(dto.refreshToken, {
        secret: configEnv().JWT_DEVICE_SECRET,
        ignoreExpiration: false,
      });
    } catch {
      throw new BadRequestException(
        'Refresh token không hợp lệ hoặc đã hết hạn',
      );
    }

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
    const device = await this.repo.findOne({
      where: { id: data.id, isDeleted: false },
    });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    if (device.status !== EDeviceStatusEnum.ONLINE.code) {
      throw new BadRequestException(
        'Thiết bị đang ngoại tuyến, không thể gửi lệnh từ xa',
      );
    }

    const isOnline = device.status === EDeviceStatusEnum.ONLINE.code;
    const commandType = isOnline
      ? ECommandTypeEnum.POWER_OFF.code
      : ECommandTypeEnum.POWER_ON.code;
    const cmd = new DeviceCommandEntity();
    cmd.id = uuidv4();
    cmd.deviceId = device.id;
    cmd.commandType = commandType;
    cmd.payloadJson = null;
    cmd.status = ECommandStatusEnum.PENDING.code;
    cmd.createdAt = new Date();

    await this.commandRepo.save(cmd);

    this.socketService.sendNewCommandNotify(device.id, cmd);

    await this.repo.update(
      { id: device.id },
      {
        lastCommandType: commandType,
        lastCommandAt: new Date(),
        updatedAt: new Date(),
      },
    );

    if (user) {
      const actionLogDto: ActionLogCreateDto = {
        functionId: device.id,
        functionType: 'DeviceEntity',
        actionType: EActionLogEnum.UPDATE.code,
        createdByCode: user.id,
        createdByName: user.fullName || user.email,
        createdNote: `Nhân viên ${user.fullName} gửi lệnh ${commandType} tới thiết bị: ${device.name}`,
        oldValue: null,
        newValue: instanceToPlain(cmd),
      };
      await this.actionLogService.create(actionLogDto);
    }

    return {
      message: `Đã gửi lệnh ${commandType} tới thiết bị thành công`,
      data: cmd,
    };
  }

  async sendCommand(dto: SendCommandDto, user?: UserDto) {
    const device = await this.repo.findOne({
      where: { id: dto.deviceId, isDeleted: false },
    });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    if (device.status !== EDeviceStatusEnum.ONLINE.code) {
      throw new BadRequestException(
        'Thiết bị đang ngoại tuyến, không thể thực hiện lệnh từ xa',
      );
    }

    const cmd = new DeviceCommandEntity();
    cmd.id = uuidv4();
    cmd.deviceId = dto.deviceId;
    cmd.commandType = dto.commandType;
    cmd.payloadJson = dto.payloadJson ? JSON.parse(dto.payloadJson) : null;
    cmd.status = ECommandStatusEnum.PENDING.code;
    cmd.createdAt = new Date();
    if (user) cmd.createdBy = user.id;

    const saved = await this.commandRepo.save(cmd);

    this.socketService.sendNewCommandNotify(device.id, saved);

    await this.repo.update(
      { id: dto.deviceId },
      {
        lastCommandType: dto.commandType,
        lastCommandAt: new Date(),
        updatedAt: new Date(),
      },
    );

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

  async recordHeartbeat(
    device: DeviceEntity,
    dto: HeartbeatDto,
    clientIp?: string,
  ) {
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

    const recent = await this.heartbeatRepo.findOne({
      where: { deviceId: device.id },
      order: { createdAt: 'DESC' },
    });
    const sampledMs = 5 * 60_000;
    if (
      !recent ||
      Date.now() - new Date(recent.createdAt).getTime() >= sampledMs
    ) {
      await this.heartbeatRepo.save(hb);
    }

    const now = new Date();
    const updatePayload: Partial<DeviceEntity> = {
      lastPingAt: now,
      lastLoginAt: now,
      status: EDeviceStatusEnum.ONLINE.code,
      updatedAt: now,
    };

    if (!device.activatedAt) updatePayload.activatedAt = now;

    // Chỉ ghi các cột có trong bảng devices, thừa một trường là cả heartbeat bị lỗi 500.
    // CPU, RAM, dung lượng trống đã lưu theo từng mốc ở bảng heartbeat.
    const telemetryFields = [
      'appVersion',
      'ipAddress',
      'osType',
      'screenWidth',
      'screenHeight',
      'orientation',
      'osVersion',
      'osSdk',
      'manufacturer',
      'brand',
      'model',
      'timezone',
      'screenType',
      'customId',
      'currentLayoutId',
      'currentLayoutName',
    ] as const satisfies (keyof HeartbeatDto & keyof DeviceEntity)[];

    for (const field of telemetryFields) {
      if (dto[field] !== undefined && dto[field] !== null) {
        Object.assign(updatePayload, { [field]: dto[field] });
      }
    }

    if (dto.screenName && (!device.name || device.name === device.deviceCode)) {
      updatePayload.name = dto.screenName;
    }

    if (!dto.ipAddress && clientIp) updatePayload.ipAddress = clientIp;

    await this.repo.update({ id: device.id }, updatePayload);

    if (device.status !== EDeviceStatusEnum.ONLINE.code) {
      this.socketService.sendDeviceStatusUpdate({
        deviceId: device.id,
        deviceName: device.name || device.deviceCode,
        status: EDeviceStatusEnum.ONLINE.code,
      });
    }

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

    const device = await this.repo.findOne({ where: { id: cmd.deviceId } });
    this.socketService.sendCommandAck({
      commandId: cmd.id,
      deviceId: cmd.deviceId,
      deviceName: device?.name || device?.deviceCode || cmd.deviceId,
      commandType: cmd.commandType,
      status: dto.status as 'ACKED' | 'FAILED',
      failedReason: dto.failedReason,
    });

    return { message: 'Ack lệnh thành công', data: cmd };
  }

  async resolveContent(device: DeviceEntity) {
    const cached = await this.resolveContentCache.getBoxed(device.id);
    if (cached) return cached;

    const result = await this.resolveContentUncached(device);
    const boxed = this.resolveContentCache.box(result);
    await this.resolveContentCache.set(device.id, boxed);
    return boxed;
  }

  async invalidateResolveContentCache(deviceIds: string[]) {
    await this.resolveContentCache.invalidateDevices(deviceIds);
  }

  private async resolveContentUncached(device: DeviceEntity) {
    const branch = device.branchId
      ? await this.branchRepo.findOne({ where: { id: device.branchId } })
      : null;
    const timezone = getDeviceTimezone(branch?.timezone, device.timezone);
    const now = new Date();

    const emergencyWhere: FindOptionsWhere<EmergencyBroadcastEntity>[] = [
      { deviceId: device.id, isActive: true, isDeleted: false },
    ];
    if (device.branchId) {
      emergencyWhere.push({
        branchId: device.branchId,
        isActive: true,
        isDeleted: false,
      });
    }
    if (device.groupId) {
      emergencyWhere.push({
        deviceGroupId: device.groupId,
        isActive: true,
        isDeleted: false,
      });
    }

    const emergencies = await this.emergencyRepo.find({
      where: emergencyWhere,
      relations: { media: true },
      order: { startsAt: 'DESC' },
    });

    const activeEmergency = emergencies.find(
      (e) =>
        e.startsAt <= now &&
        e.expiresAt > now &&
        targetMatchesDevice(e, device),
    );

    if (activeEmergency) {
      return {
        message: 'Thành công',
        data: {
          type: 'EMERGENCY',
          emergency: activeEmergency,
          validUntil: activeEmergency.expiresAt,
        },
      };
    }

    const targetWhere: FindOptionsWhere<PlaylistTargetEntity>[] = [
      { deviceId: device.id, isActive: true, isDeleted: false },
    ];
    if (device.branchId) {
      targetWhere.push({
        branchId: device.branchId,
        isActive: true,
        isDeleted: false,
      });
    }
    if (device.groupId) {
      targetWhere.push({
        deviceGroupId: device.groupId,
        isActive: true,
        isDeleted: false,
      });
    }

    const targets = await this.playlistTargetRepo.find({
      where: targetWhere,
      relations: {
        timeSlot: true,
        playlist: {
          layout: true,
          playlistItems: { media: true },
        },
      },
    });

    const validTargets = targets.filter(
      (t) =>
        targetMatchesDevice(t, device) &&
        isPlaylistTargetActive(t, now, timezone),
    );

    if (validTargets.length === 0) {
      const validUntil = new Date(now.getTime() + 60_000).toISOString();
      return {
        message: 'Thành công',
        data: { type: 'NONE', validUntil },
      };
    }

    validTargets.sort(
      (a, b) =>
        a.priority - b.priority ||
        a.createdAt.getTime() - b.createdAt.getTime(),
    );

    const winner = validTargets[0];
    const playlist = winner.playlist;
    if (!playlist) {
      return {
        message: 'Thành công',
        data: {
          type: 'NONE',
          validUntil: new Date(now.getTime() + 60_000).toISOString(),
        },
      };
    }

    const sortedTargets = [...targets].sort(
      (a, b) =>
        a.priority - b.priority ||
        a.createdAt.getTime() - b.createdAt.getTime(),
    );

    const queue = sortedTargets.slice(0, 8).map((t) => ({
      id: t.id,
      playlistId: t.playlistId,
      playlistName: t.playlist?.name,
      timeSlotName: t.timeSlot?.name ?? 'Cả ngày',
      priority: t.priority,
      isActive: validTargets.some((vt) => vt.id === t.id),
      startDate: t.startDate,
      endDate: t.endDate,
    }));

    let validUntil: string | undefined;
    if (winner.timeSlot?.endTime) {
      const endAt = getTimeSlotEndAt(
        now,
        winner.timeSlot.startTime,
        winner.timeSlot.endTime,
        timezone,
      );
      if (endAt) validUntil = endAt.toISOString();
    }
    if (!validUntil) {
      validUntil = new Date(now.getTime() + 90_000).toISOString();
    }

    return this.buildPlaylistResponse(device, playlist, queue, validUntil);
  }

  private buildPlaylistResponse(
    device: DeviceEntity,
    playlist: any,
    queue?: any[],
    validUntil?: string,
  ) {
    const items = (playlist.playlistItems || [])
      .filter(
        (item: any) => !item.isDeleted && item.media && !item.media.isDeleted,
      )
      .sort(
        (a: any, b: any) =>
          a.zoneId.localeCompare(b.zoneId) || a.sortOrder - b.sortOrder,
      )
      .map((item: any) => ({
        id: item.id,
        mediaId: item.mediaId,
        zoneId: item.zoneId,
        sortOrder: item.sortOrder,
        displayDuration: item.displayDuration,
        media: {
          id: item.media.id,
          name: item.media.name,
          fileUrl: item.media.fileUrl,
          fileType: item.media.fileType,
          fileSize: item.media.fileSize,
          duration: item.media.duration,
          checksum: item.media.checksum,
        },
      }));

    void this.cacheCurrentLayout(device, playlist.layout);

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
          updatedAt: playlist.updatedAt ?? null,
          rev: playlist.updatedAt ?? playlist.id,
          items,
        },
        queue: queue || [],
        validUntil: validUntil || null,
      },
    };
  }

  private async cacheCurrentLayout(device: DeviceEntity, layout?: any) {
    if (!layout?.id) return;
    await this.repo.update(
      { id: device.id },
      {
        currentLayoutId: layout.id,
        currentLayoutName: layout.name || null,
        updatedAt: new Date(),
      },
    );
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

  async approveDevice(data: IdDto, user: UserDto) {
    const device = await this.repo.findOne({ where: { id: data.id } });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');
    if (device.status !== EDeviceStatusEnum.PENDING_ACTIVATION.code) {
      throw new BadRequestException(
        'Thiết bị không ở trạng thái chờ kích hoạt',
      );
    }

    const oldValue = instanceToPlain(device);
    device.status = EDeviceStatusEnum.ONLINE.code;
    device.activatedAt = new Date();
    device.lastPingAt = new Date();
    device.updatedAt = new Date();
    device.updatedBy = user.id;

    const saved = await this.repo.save(device);

    try {
      await this.sendCommand(
        {
          deviceId: device.id,
          commandType: 'SYNC',
          payloadJson: null,
        },
        user,
      );
    } catch (sendErr) {
      this.logger.error(
        `Không thể gửi lệnh SYNC tự động khi phê duyệt: ${(sendErr as Error).message}`,
      );
    }

    try {
      this.socketService.sendDeviceActivatedNotify(device.id);
    } catch (socketErr) {
      this.logger.error(
        `Không thể gửi sự kiện socket activated: ${(socketErr as Error).message}`,
      );
    }

    const actionLogDto: ActionLogCreateDto = {
      functionId: device.id,
      functionType: 'DeviceEntity',
      actionType: EActionLogEnum.ACTIVATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} phê duyệt kích hoạt thiết bị: ${device.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };
    await this.actionLogService.create(actionLogDto);

    return {
      message: 'Phê duyệt kích hoạt thiết bị thành công',
      data: saved,
    };
  }

  async delete(data: IdDto, user: UserDto) {
    const device = await this.repo.findOne({ where: { id: data.id } });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const oldValue = instanceToPlain(device);
    device.isDeleted = true;
    device.updatedAt = new Date();
    device.updatedBy = user.id;

    const saved = await this.repo.save(device);

    const actionLogDto: ActionLogCreateDto = {
      functionId: device.id,
      functionType: 'DeviceEntity',
      actionType: EActionLogEnum.DELETE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} xóa thiết bị: ${device.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };
    await this.actionLogService.create(actionLogDto);

    return { message: 'Xóa thiết bị thành công', data: saved };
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

  async movePlaylistTarget(
    device: DeviceEntity,
    targetId: string,
    action: 'up' | 'down' | 'top' | 'bottom',
  ) {
    const target = await this.playlistTargetRepo.findOne({
      where: { id: targetId },
    });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');
    if (
      target.deviceId !== device.id &&
      target.branchId !== device.branchId &&
      target.deviceGroupId !== device.groupId
    ) {
      throw new BadRequestException(
        'Lịch phát này không thuộc quyền quản lý của thiết bị',
      );
    }

    const whereClause: any = { targetType: target.targetType };
    if (target.targetType === ETargetTypeEnum.DEVICE.code)
      whereClause.deviceId = target.deviceId;
    else if (target.targetType === ETargetTypeEnum.BRANCH.code)
      whereClause.branchId = target.branchId;
    else if (target.targetType === ETargetTypeEnum.DEVICE_GROUP.code)
      whereClause.deviceGroupId = target.deviceGroupId;

    const allTargets = await this.playlistTargetRepo.find({
      where: whereClause,
      order: { priority: 'ASC' },
    });

    const index = allTargets.findIndex((t) => t.id === targetId);
    if (index === -1)
      throw new NotFoundException('Lịch phát không nằm trong danh sách');

    if (action === 'up') {
      if (index > 0) {
        const temp = allTargets[index].priority;
        allTargets[index].priority = allTargets[index - 1].priority;
        allTargets[index - 1].priority = temp;
        await this.playlistTargetRepo.save([
          allTargets[index],
          allTargets[index - 1],
        ]);
      }
    } else if (action === 'down') {
      if (index < allTargets.length - 1) {
        const temp = allTargets[index].priority;
        allTargets[index].priority = allTargets[index + 1].priority;
        allTargets[index + 1].priority = temp;
        await this.playlistTargetRepo.save([
          allTargets[index],
          allTargets[index + 1],
        ]);
      }
    } else if (action === 'top') {
      if (index > 0) {
        const targetToMove = allTargets[index];
        for (let i = 0; i < index; i++) {
          allTargets[i].priority += 1;
        }
        targetToMove.priority = 1;
        await this.playlistTargetRepo.save([
          ...allTargets.slice(0, index),
          targetToMove,
        ]);
      }
    } else if (action === 'bottom') {
      if (index < allTargets.length - 1) {
        const targetToMove = allTargets[index];
        for (let i = index + 1; i < allTargets.length; i++) {
          allTargets[i].priority -= 1;
        }
        targetToMove.priority = allTargets[allTargets.length - 1].priority;
        await this.playlistTargetRepo.save([
          ...allTargets.slice(index + 1),
          targetToMove,
        ]);
      }
    }

    const finalTargets = await this.playlistTargetRepo.find({
      where: whereClause,
      order: { priority: 'ASC', createdAt: 'ASC' },
    });
    for (let i = 0; i < finalTargets.length; i++) {
      finalTargets[i].priority = i + 1;
      await this.playlistTargetRepo.save(finalTargets[i]);
    }

    // Player tải lại hàng đợi ngay sau khi sửa, không được nhận bản cũ trong bộ nhớ đệm
    await this.resolveContentCache.invalidateDevices([device.id]);
    return { message: 'Thay đổi độ ưu tiên thành công' };
  }

  async deletePlaylistTarget(device: DeviceEntity, targetId: string) {
    const target = await this.playlistTargetRepo.findOne({
      where: { id: targetId },
    });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');
    if (
      target.deviceId !== device.id &&
      target.branchId !== device.branchId &&
      target.deviceGroupId !== device.groupId
    ) {
      throw new BadRequestException(
        'Lịch phát này không thuộc quyền quản lý của thiết bị',
      );
    }

    await this.playlistTargetRepo.remove(target);

    const whereClause: any = { targetType: target.targetType };
    if (target.targetType === ETargetTypeEnum.DEVICE.code)
      whereClause.deviceId = target.deviceId;
    else if (target.targetType === ETargetTypeEnum.BRANCH.code)
      whereClause.branchId = target.branchId;
    else if (target.targetType === ETargetTypeEnum.DEVICE_GROUP.code)
      whereClause.deviceGroupId = target.deviceGroupId;

    const remaining = await this.playlistTargetRepo.find({
      where: whereClause,
      order: { priority: 'ASC' },
    });
    for (let i = 0; i < remaining.length; i++) {
      remaining[i].priority = i + 1;
      await this.playlistTargetRepo.save(remaining[i]);
    }

    // Player tải lại hàng đợi ngay sau khi sửa, không được nhận bản cũ trong bộ nhớ đệm
    await this.resolveContentCache.invalidateDevices([device.id]);
    return { message: 'Xóa lịch phát thành công' };
  }
}
