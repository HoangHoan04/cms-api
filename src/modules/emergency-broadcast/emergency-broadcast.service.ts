import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import {
  Between,
  FindOptionsWhere,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  EActionLogEnum,
  ECommandStatusEnum,
  ECommandTypeEnum,
  ETargetTypeEnum,
} from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DeviceCommandEntity, EmergencyBroadcastEntity } from '~/entities';
import {
  BranchRepository,
  DeviceCommandRepository,
  DeviceGroupRepository,
  DeviceRepository,
  EmergencyBroadcastRepository,
  MediaRepository,
} from '~/repositories';
import { ResolveContentCacheService } from '~/common/services/resolve-content-cache.service';
import { ActionLogService } from '../action-log/action-log.service';
import { coreHelper } from '~/core/helpers';
import {
  CreateEmergencyBroadcastDto,
  FilterEmergencyBroadcastDto,
  UpdateEmergencyBroadcastDto,
} from './dto';

@Injectable()
export class EmergencyBroadcastService {
  constructor(
    private readonly repo: EmergencyBroadcastRepository,
    private readonly mediaRepo: MediaRepository,
    private readonly deviceRepo: DeviceRepository,
    private readonly branchRepo: BranchRepository,
    private readonly groupRepo: DeviceGroupRepository,
    private readonly commandRepo: DeviceCommandRepository,
    private readonly actionLogService: ActionLogService,
    private readonly resolveContentCache: ResolveContentCacheService,
  ) {}

  private validateDateRange(startsAt: string, expiresAt: string): void {
    const start = new Date(startsAt);
    const end = new Date(expiresAt);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('startsAt hoặc expiresAt không hợp lệ');
    }
    if (start >= end) {
      throw new BadRequestException('startsAt phải trước expiresAt');
    }
  }

  private async validateTargetRef(dto: {
    targetType: string;
    targetRefId?: string;
    deviceId?: string;
    branchId?: string;
    deviceGroupId?: string;
  }): Promise<void> {
    if (dto.targetRefId) {
      if (dto.targetType === ETargetTypeEnum.DEVICE.code)
        dto.deviceId = dto.targetRefId;
      if (dto.targetType === ETargetTypeEnum.BRANCH.code)
        dto.branchId = dto.targetRefId;
      if (dto.targetType === ETargetTypeEnum.DEVICE_GROUP.code)
        dto.deviceGroupId = dto.targetRefId;
    }

    switch (dto.targetType) {
      case ETargetTypeEnum.DEVICE.code:
        if (!dto.deviceId) {
          throw new BadRequestException(
            'deviceId là bắt buộc khi targetType=DEVICE',
          );
        }
        const device = await this.deviceRepo.findOne({
          where: { id: dto.deviceId, isDeleted: false },
        });
        if (!device) throw new NotFoundException('Không tìm thấy thiết bị');
        break;

      case ETargetTypeEnum.BRANCH.code:
        if (!dto.branchId) {
          throw new BadRequestException(
            'branchId là bắt buộc khi targetType=BRANCH',
          );
        }
        const branch = await this.branchRepo.findOne({
          where: { id: dto.branchId, isDeleted: false },
        });
        if (!branch) throw new NotFoundException('Không tìm thấy chi nhánh');
        break;

      case ETargetTypeEnum.DEVICE_GROUP.code:
        if (!dto.deviceGroupId) {
          throw new BadRequestException(
            'deviceGroupId là bắt buộc khi targetType=DEVICE_GROUP',
          );
        }
        const group = await this.groupRepo.findOne({
          where: { id: dto.deviceGroupId, isDeleted: false },
        });
        if (!group) throw new NotFoundException('Không tìm thấy nhóm thiết bị');
        break;

      default:
        throw new BadRequestException('targetType không hợp lệ');
    }
  }

  private async pushSyncCommandToTargets(
    targetType: string,
    targetId: string,
  ): Promise<void> {
    let deviceIds: string[] = [];

    if (targetType === ETargetTypeEnum.DEVICE.code) {
      deviceIds = [targetId];
    } else if (targetType === ETargetTypeEnum.BRANCH.code) {
      const devices = await this.deviceRepo.find({
        where: { branchId: targetId, isDeleted: false },
        select: { id: true },
      });
      deviceIds = devices.map((d) => d.id);
    } else if (targetType === ETargetTypeEnum.DEVICE_GROUP.code) {
      const devices = await this.deviceRepo.find({
        where: { groupId: targetId, isDeleted: false },
        select: { id: true },
      });
      deviceIds = devices.map((d) => d.id);
    }

    if (deviceIds.length === 0) return;

    await this.resolveContentCache.invalidateDevices(deviceIds);

    const commands: DeviceCommandEntity[] = deviceIds.map((deviceId) => {
      const cmd = new DeviceCommandEntity();
      cmd.id = uuidv4();
      cmd.deviceId = deviceId;
      cmd.commandType = ECommandTypeEnum.SYNC_NOW.code;
      cmd.status = ECommandStatusEnum.PENDING.code;
      cmd.createdAt = new Date();
      return cmd;
    });

    await this.commandRepo.save(commands);
  }

  async pagination(
    user: UserDto,
    data: PaginationDto<FilterEmergencyBroadcastDto>,
  ) {
    const whereCon: FindOptionsWhere<EmergencyBroadcastEntity> = {};

    if (user.companyId) {
      whereCon.companyId = user.companyId;
    }

    if (data.where?.search) {
      whereCon.message = ILike(`%${data.where.search}%`);
    }

    if (data.where?.targetType) {
      whereCon.targetType = data.where.targetType;
    }

    const fromDate =
      data.where?.fromDate ?? data.where?.effectiveDate?.[0];
    const toDate =
      data.where?.toDate ?? data.where?.effectiveDate?.[1];
    const dateFilter = coreHelper.getDateRangeFilter(fromDate, toDate);
    if (dateFilter) {
      whereCon.startsAt = dateFilter;
    }

    if ([true, false].includes(data.where?.isActive)) {
      whereCon.isActive = data.where.isActive;
    }
    if ([true, false].includes(data.where?.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: {
        media: true,
        device: true,
        branch: true,
        deviceGroup: true,
      },
      skip: data.skip,
      take: data.take,
      order: { startsAt: 'DESC', createdAt: 'DESC' },
    });

    return { data: list, total };
  }

  async findById(user: UserDto, data: IdDto) {
    const whereCon: FindOptionsWhere<EmergencyBroadcastEntity> = {
      id: data.id,
    };
    if (user.companyId) {
      whereCon.companyId = user.companyId;
    }

    const item = await this.repo.findOne({
      where: whereCon,
      relations: {
        media: true,
        device: true,
        branch: true,
        deviceGroup: true,
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy thông báo khẩn cấp');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateEmergencyBroadcastDto) {
    this.validateDateRange(dto.startsAt, dto.expiresAt);
    await this.validateTargetRef(dto);

    const mediaWhere: FindOptionsWhere<any> = {
      id: dto.mediaId,
      isDeleted: false,
    };
    if (user.companyId) {
      mediaWhere.companyId = user.companyId;
    }
    const media = await this.mediaRepo.findOne({
      where: mediaWhere,
    });
    if (!media) throw new NotFoundException('Không tìm thấy media');

    const entity = new EmergencyBroadcastEntity();
    entity.id = uuidv4();
    entity.companyId = user.companyId || null;
    entity.mediaId = dto.mediaId;
    entity.targetType = dto.targetType;
    const targetRefId = dto.targetRefId;
    entity.deviceId =
      (dto.targetType === ETargetTypeEnum.DEVICE.code
        ? targetRefId || dto.deviceId
        : null) ?? null;
    entity.branchId =
      (dto.targetType === ETargetTypeEnum.BRANCH.code
        ? targetRefId || dto.branchId
        : null) ?? null;
    entity.deviceGroupId =
      (dto.targetType === ETargetTypeEnum.DEVICE_GROUP.code
        ? targetRefId || dto.deviceGroupId
        : null) ?? null;
    entity.message = dto.message ?? null;
    entity.startsAt = new Date(dto.startsAt);
    entity.expiresAt = new Date(dto.expiresAt);
    entity.isActive = dto.isActive !== undefined ? dto.isActive : true;
    entity.createdBy = user.id;
    entity.createdAt = new Date();

    const saved = await this.repo.save(entity);

    if (saved.isActive) {
      const targetId = saved.deviceId || saved.branchId || saved.deviceGroupId;
      if (targetId) {
        await this.pushSyncCommandToTargets(saved.targetType, targetId);
      }
    }

    await this.actionLogService.create({
      functionId: entity.id,
      functionType: 'EmergencyBroadcastEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Tạo mới phát khẩn cấp: ${entity.id}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Tạo phát khẩn cấp thành công', data: saved };
  }

  async update(user: UserDto, dto: UpdateEmergencyBroadcastDto) {
    const whereCon: FindOptionsWhere<EmergencyBroadcastEntity> = {
      id: dto.id,
    };
    if (user.companyId) {
      whereCon.companyId = user.companyId;
    }

    const entity = await this.repo.findOne({
      where: whereCon,
    });
    if (!entity) throw new NotFoundException('Không tìm thấy phát khẩn cấp');

    const startsAt = dto.startsAt ?? entity.startsAt.toISOString();
    const expiresAt = dto.expiresAt ?? entity.expiresAt.toISOString();
    this.validateDateRange(startsAt, expiresAt);

    const merged = {
      targetType: dto.targetType ?? entity.targetType,
      targetRefId: dto.targetRefId,
      deviceId: dto.deviceId ?? entity.deviceId,
      branchId: dto.branchId ?? entity.branchId,
      deviceGroupId: dto.deviceGroupId ?? entity.deviceGroupId,
    };
    await this.validateTargetRef(merged);

    if (dto.mediaId) {
      const mediaWhere: FindOptionsWhere<any> = {
        id: dto.mediaId,
        isDeleted: false,
      };
      if (user.companyId) {
        mediaWhere.companyId = user.companyId;
      }
      const media = await this.mediaRepo.findOne({
        where: mediaWhere,
      });
      if (!media) throw new NotFoundException('Không tìm thấy media');
      entity.mediaId = dto.mediaId;
    }

    const oldValue = instanceToPlain(entity);

    entity.targetType = merged.targetType;
    if (dto.targetRefId) {
      entity.deviceId =
        merged.targetType === ETargetTypeEnum.DEVICE.code ? dto.targetRefId : null;
      entity.branchId =
        merged.targetType === ETargetTypeEnum.BRANCH.code ? dto.targetRefId : null;
      entity.deviceGroupId =
        merged.targetType === ETargetTypeEnum.DEVICE_GROUP.code
          ? dto.targetRefId
          : null;
    } else {
      entity.deviceId =
        dto.deviceId !== undefined ? dto.deviceId : entity.deviceId;
      entity.branchId =
        dto.branchId !== undefined ? dto.branchId : entity.branchId;
      entity.deviceGroupId =
        dto.deviceGroupId !== undefined
          ? dto.deviceGroupId
          : entity.deviceGroupId;
    }
    entity.message = dto.message !== undefined ? dto.message : entity.message;
    entity.startsAt = new Date(startsAt);
    entity.expiresAt = new Date(expiresAt);
    if (dto.isActive !== undefined) {
      entity.isActive = dto.isActive;
      entity.isDeleted = !dto.isActive;
    }

    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);

    if (saved.isActive) {
      const targetId = saved.deviceId || saved.branchId || saved.deviceGroupId;
      if (targetId) {
        await this.pushSyncCommandToTargets(saved.targetType, targetId);
      }
    }

    await this.actionLogService.create({
      functionId: entity.id,
      functionType: 'EmergencyBroadcastEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật phát khẩn cấp: ${entity.id}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật phát khẩn cấp thành công', data: saved };
  }

  async delete(user: UserDto, data: IdDto) {
    const whereCon: FindOptionsWhere<EmergencyBroadcastEntity> = {
      id: data.id,
    };
    if (user.companyId) {
      whereCon.companyId = user.companyId;
    }

    const entity = await this.repo.findOne({
      where: whereCon,
    });
    if (!entity) throw new NotFoundException('Không tìm thấy phát khẩn cấp');

    const oldValue = instanceToPlain(entity);

    await this.repo.delete(entity.id);

    const targetId = entity.deviceId || entity.branchId || entity.deviceGroupId;
    if (targetId) {
      await this.pushSyncCommandToTargets(entity.targetType, targetId);
    }

    await this.actionLogService.create({
      functionId: entity.id,
      functionType: 'EmergencyBroadcastEntity',
      actionType: EActionLogEnum.DELETE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Xóa phát khẩn cấp hoàn toàn: ${entity.id}`,
      oldValue,
      newValue: null,
    });

    return { message: 'Xóa phát khẩn cấp thành công' };
  }

  async toggleStatus(user: UserDto, data: IdDto & { isActive: boolean }) {
    const whereCon: FindOptionsWhere<EmergencyBroadcastEntity> = {
      id: data.id,
    };
    if (user.companyId) {
      whereCon.companyId = user.companyId;
    }

    const entity = await this.repo.findOne({
      where: whereCon,
    });
    if (!entity) throw new NotFoundException('Không tìm thấy phát khẩn cấp');

    const oldValue = instanceToPlain(entity);

    entity.isActive = data.isActive;
    entity.isDeleted = !data.isActive;
    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);

    const targetId = entity.deviceId || entity.branchId || entity.deviceGroupId;
    if (targetId) {
      await this.pushSyncCommandToTargets(entity.targetType, targetId);
    }

    await this.actionLogService.create({
      functionId: entity.id,
      functionType: 'EmergencyBroadcastEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `${data.isActive ? 'Kích hoạt' : 'Hủy kích hoạt'} phát khẩn cấp ${entity.id}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật trạng thái thành công', data: saved };
  }
}
