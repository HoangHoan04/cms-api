import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import dayjs from 'dayjs';
import { Not } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  EActionLogEnum,
  EApprovalStatusEnum,
  ECommandStatusEnum,
  EDeviceStatusEnum,
  ERecurrenceTypeEnum,
  ETargetTypeEnum,
} from '~/common/enums';
import { timeWindowsOverlap } from '~/common/helpers/playlist-target.helper';
import { ResolveContentCacheService } from '~/common/services/resolve-content-cache.service';
import { IdDto, UserDto } from '~/dto';
import {
  DeviceCommandEntity,
  DeviceEntity,
  PlaylistTargetEntity,
} from '~/entities';
import {
  BranchRepository,
  DeviceGroupRepository,
  DeviceRepository,
  PlaylistRepository,
  PlaylistTargetRepository,
  TimeSlotRepository,
} from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import { SocketGatewayService } from '../socket/socket.service';
import {
  CreatePlaylistTargetDto,
  ListPlaylistTargetDto,
  TogglePlaylistTargetStatusDto,
  UpdatePlaylistTargetDto,
} from './dto';

@Injectable()
export class PlaylistTargetService {
  constructor(
    private readonly targetRepo: PlaylistTargetRepository,
    private readonly playlistRepo: PlaylistRepository,
    private readonly timeSlotRepo: TimeSlotRepository,
    private readonly deviceRepo: DeviceRepository,
    private readonly branchRepo: BranchRepository,
    private readonly deviceGroupRepo: DeviceGroupRepository,
    private readonly actionLogService: ActionLogService,
    private readonly socketService: SocketGatewayService,
    private readonly resolveContentCache: ResolveContentCacheService,
  ) {}

  private async resolveTargetDeviceIds(
    target: PlaylistTargetEntity,
  ): Promise<string[]> {
    if (target.targetType === ETargetTypeEnum.DEVICE.code && target.deviceId) {
      return [target.deviceId];
    }
    if (target.targetType === ETargetTypeEnum.BRANCH.code && target.branchId) {
      const devices = await this.deviceRepo.find({
        where: { branchId: target.branchId, isDeleted: false },
        select: { id: true },
      });
      return devices.map((d) => d.id);
    }
    if (
      target.targetType === ETargetTypeEnum.DEVICE_GROUP.code &&
      target.deviceGroupId
    ) {
      const devices = await this.deviceRepo.find({
        where: { groupId: target.deviceGroupId, isDeleted: false },
        select: { id: true },
      });
      return devices.map((d) => d.id);
    }
    return [];
  }

  private async notifyTargetDevices(target: PlaylistTargetEntity) {
    const deviceIds = await this.resolveTargetDeviceIds(target);
    await this.resolveContentCache.invalidateDevices(deviceIds);

    for (const deviceId of deviceIds) {
      try {
        const device = await this.deviceRepo.findOne({
          where: { id: deviceId, isDeleted: false },
        });
        if (device && device.status === EDeviceStatusEnum.ONLINE.code) {
          const cmd = new DeviceCommandEntity();
          cmd.id = uuidv4();
          cmd.deviceId = deviceId;
          cmd.commandType = 'SYNC';
          cmd.payloadJson = null;
          cmd.status = ECommandStatusEnum.PENDING.code;
          cmd.createdAt = new Date();

          await this.targetRepo.manager.save(cmd);
          await this.deviceRepo.manager.update(
            DeviceEntity,
            { id: deviceId },
            { lastCommandType: 'SYNC', lastCommandAt: new Date() },
          );

          this.socketService.sendNewCommandNotify(device.id, cmd);
          this.socketService.sendContentChanged(deviceId);
        }
      } catch (err) {
        console.error('Failed to notify device on target change:', err);
      }
    }
  }

  private validateDateRange(startDate: string, endDate: string): void {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('startDate hoặc endDate không hợp lệ');
    }
    if (start > end) {
      throw new BadRequestException('startDate phải trước hoặc bằng endDate');
    }
  }

  private async validateApprovedPlaylist(
    playlistId: string,
    companyId: string,
  ) {
    const playlist = await this.playlistRepo.findOne({
      where: { id: playlistId, companyId, isDeleted: false },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');

    if (playlist.approvalStatus !== EApprovalStatusEnum.APPROVED.code) {
      throw new BadRequestException(
        'Chỉ có thể gán lịch phát khi playlist đã được phê duyệt',
      );
    }

    return playlist;
  }

  private async validateTargetRef(dto: {
    targetType: string;
    targetRefId?: string;
    deviceId?: string;
    branchId?: string;
    deviceGroupId?: string;
  }): Promise<void> {
    if (dto.targetRefId) {
      if (dto.targetType === ETargetTypeEnum.DEVICE.code) dto.deviceId = dto.targetRefId;
      if (dto.targetType === ETargetTypeEnum.BRANCH.code) dto.branchId = dto.targetRefId;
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
        const group = await this.deviceGroupRepo.findOne({
          where: { id: dto.deviceGroupId, isDeleted: false },
        });
        if (!group) throw new NotFoundException('Không tìm thấy nhóm thiết bị');
        break;

      default:
        throw new BadRequestException('targetType không hợp lệ');
    }
  }

  private validateRecurrence(dto: {
    recurrenceType?: string;
    recurrenceDaysOfWeek?: string | string[];
    recurrenceInterval?: number;
  }): void {
    const recurrenceType = dto.recurrenceType ?? ERecurrenceTypeEnum.NONE.code;
    const daysOfWeek = Array.isArray(dto.recurrenceDaysOfWeek)
      ? dto.recurrenceDaysOfWeek.join(',')
      : dto.recurrenceDaysOfWeek;

    if (
      recurrenceType === ERecurrenceTypeEnum.WEEKLY.code &&
      !daysOfWeek
    ) {
      throw new BadRequestException(
        'recurrenceDaysOfWeek là bắt buộc khi recurrenceType=WEEKLY',
      );
    }

    if (
      [
        ERecurrenceTypeEnum.DAILY.code,
        ERecurrenceTypeEnum.WEEKLY.code,
        ERecurrenceTypeEnum.MONTHLY.code,
      ].includes(recurrenceType) &&
      dto.recurrenceInterval !== undefined &&
      dto.recurrenceInterval < 1
    ) {
      throw new BadRequestException('recurrenceInterval phải >= 1');
    }
  }

  private assignTargetFields(
    target: PlaylistTargetEntity,
    dto: CreatePlaylistTargetDto | UpdatePlaylistTargetDto,
  ): void {
    if (dto.playlistId !== undefined) target.playlistId = dto.playlistId;
    if (dto.timeSlotId !== undefined) target.timeSlotId = dto.timeSlotId || null;
    if (dto.targetType !== undefined) target.targetType = dto.targetType;

    const refId = dto.targetRefId;
    if (refId) {
      if (dto.targetType === ETargetTypeEnum.DEVICE.code) target.deviceId = refId;
      if (dto.targetType === ETargetTypeEnum.BRANCH.code) target.branchId = refId;
      if (dto.targetType === ETargetTypeEnum.DEVICE_GROUP.code)
        target.deviceGroupId = refId;
    } else {
      if (dto.deviceId !== undefined) target.deviceId = dto.deviceId;
      if (dto.branchId !== undefined) target.branchId = dto.branchId;
      if (dto.deviceGroupId !== undefined)
        target.deviceGroupId = dto.deviceGroupId;
    }

    if (dto.startDate !== undefined) target.startDate = new Date(dto.startDate);
    if (dto.endDate !== undefined) {
      const end = new Date(dto.endDate);
      if (typeof dto.endDate === 'string' && dto.endDate.length === 10) {
        end.setHours(23, 59, 59, 999);
      }
      target.endDate = end;
    }
    if (dto.recurrenceType !== undefined)
      target.recurrenceType = dto.recurrenceType;
    if (dto.recurrenceInterval !== undefined)
      target.recurrenceInterval = dto.recurrenceInterval
        ? Number(dto.recurrenceInterval)
        : null;
    if (dto.recurrenceDaysOfWeek !== undefined) {
      target.recurrenceDaysOfWeek = Array.isArray(dto.recurrenceDaysOfWeek)
        ? dto.recurrenceDaysOfWeek.join(',')
        : dto.recurrenceDaysOfWeek || null;
    }
    if (dto.recurrenceEndDate !== undefined) {
      if (dto.recurrenceEndDate) {
        const recEnd = new Date(dto.recurrenceEndDate);
        if (
          typeof dto.recurrenceEndDate === 'string' &&
          dto.recurrenceEndDate.length === 10
        ) {
          recEnd.setHours(23, 59, 59, 999);
        }
        target.recurrenceEndDate = recEnd;
      } else {
        target.recurrenceEndDate = null;
      }
    }
    if (dto.priority !== undefined) target.priority = Number(dto.priority) || 1;
    if (dto.eventName !== undefined) target.eventName = dto.eventName || null;
  }

  private async validateTimeSlot(timeSlotId?: string): Promise<void> {
    if (!timeSlotId) return;

    const timeSlot = await this.timeSlotRepo.findOne({
      where: { id: timeSlotId, isDeleted: false },
    });
    if (!timeSlot) throw new NotFoundException('Không tìm thấy khung giờ phát');
  }

  private async detectScheduleConflicts(
    target: PlaylistTargetEntity,
    excludeId?: string,
  ): Promise<string[]> {
    const whereClause: any = {
      targetType: target.targetType,
      isActive: true,
      isDeleted: false,
    };
    if (target.targetType === ETargetTypeEnum.DEVICE.code) {
      whereClause.deviceId = target.deviceId;
    } else if (target.targetType === ETargetTypeEnum.BRANCH.code) {
      whereClause.branchId = target.branchId;
    } else if (target.targetType === ETargetTypeEnum.DEVICE_GROUP.code) {
      whereClause.deviceGroupId = target.deviceGroupId;
    }

    const others = await this.targetRepo.find({
      where: whereClause,
      relations: { timeSlot: true, playlist: true },
    });

    const warnings: string[] = [];
    const startA = dayjs(target.startDate).startOf('day');
    const endA = dayjs(target.endDate).endOf('day');

    for (const other of others) {
      if (excludeId && other.id === excludeId) continue;
      if (other.id === target.id) continue;

      const startB = dayjs(other.startDate).startOf('day');
      const endB = dayjs(other.endDate).endOf('day');
      const datesOverlap = startA.isBefore(endB) && startB.isBefore(endA);
      if (!datesOverlap) continue;

      const slotA = target.timeSlotId
        ? await this.timeSlotRepo.findOne({ where: { id: target.timeSlotId } })
        : null;
      const slotB = other.timeSlot;

      if (!slotA && !slotB) {
        warnings.push(
          `Trùng lịch cả ngày với target ${other.id} (playlist: ${other.playlist?.name || other.playlistId}, priority ${other.priority})`,
        );
        continue;
      }
      if (!slotA || !slotB) {
        warnings.push(
          `Có thể trùng khung giờ với target ${other.id} (một bên cả ngày, priority ${other.priority})`,
        );
        continue;
      }

      const aStart = dayjs(slotA.startTime).format('HH:mm:ss');
      const aEnd = dayjs(slotA.endTime).format('HH:mm:ss');
      const bStart = dayjs(slotB.startTime).format('HH:mm:ss');
      const bEnd = dayjs(slotB.endTime).format('HH:mm:ss');

      if (timeWindowsOverlap(aStart, aEnd, bStart, bEnd)) {
        warnings.push(
          `Trùng timeslot với target ${other.id} (${slotB.name || 'khung giờ'}, playlist: ${other.playlist?.name || other.playlistId}, priority ${other.priority}). Số priority nhỏ hơn sẽ thắng.`,
        );
      }
    }

    return warnings;
  }

  async create(user: UserDto, dto: CreatePlaylistTargetDto) {
    await this.validateApprovedPlaylist(dto.playlistId, user.companyId);
    await this.validateTargetRef(dto);
    await this.validateTimeSlot(dto.timeSlotId);
    this.validateDateRange(dto.startDate, dto.endDate);
    this.validateRecurrence(dto);

    const target = new PlaylistTargetEntity();
    target.id = uuidv4();
    target.recurrenceType = ERecurrenceTypeEnum.NONE.code;
    target.priority = 1;
    target.isActive = true;
    this.assignTargetFields(target, dto);
    target.createdBy = user.id;
    target.createdAt = new Date();

    const whereClause: any = {
      targetType: target.targetType,
    };
    if (target.targetType === ETargetTypeEnum.DEVICE.code) {
      whereClause.deviceId = target.deviceId;
    } else if (target.targetType === ETargetTypeEnum.BRANCH.code) {
      whereClause.branchId = target.branchId;
    } else if (target.targetType === ETargetTypeEnum.DEVICE_GROUP.code) {
      whereClause.deviceGroupId = target.deviceGroupId;
    }

    const existingTargets = await this.targetRepo.find({
      where: whereClause,
      order: { priority: 'ASC' },
    });
    let currentPriority = target.priority;
    for (const t of existingTargets) {
      if (t.priority === currentPriority) {
        t.priority = currentPriority + 1;
        await this.targetRepo.save(t);
        currentPriority++;
      }
    }

    const saved = await this.targetRepo.save(target);

    await this.actionLogService.create({
      functionId: dto.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Tạo lịch phát cho playlist target ${saved.id}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    await this.notifyTargetDevices(saved);
    const warnings = await this.detectScheduleConflicts(saved, saved.id);
    return {
      message: 'Tạo lịch phát thành công',
      data: saved,
      warnings,
    };
  }

  async update(user: UserDto, dto: UpdatePlaylistTargetDto) {
    const target = await this.targetRepo.findOne({ where: { id: dto.id } });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');

    const playlistId = dto.playlistId ?? target.playlistId;
    await this.validateApprovedPlaylist(playlistId, user.companyId);

    const merged = {
      targetType: dto.targetType ?? target.targetType,
      deviceId: dto.deviceId ?? target.deviceId,
      branchId: dto.branchId ?? target.branchId,
      deviceGroupId: dto.deviceGroupId ?? target.deviceGroupId,
      startDate: dto.startDate ?? target.startDate.toISOString(),
      endDate: dto.endDate ?? target.endDate.toISOString(),
      recurrenceType: dto.recurrenceType ?? target.recurrenceType,
      recurrenceDaysOfWeek:
        dto.recurrenceDaysOfWeek ?? target.recurrenceDaysOfWeek,
      recurrenceInterval: dto.recurrenceInterval ?? target.recurrenceInterval,
      timeSlotId: dto.timeSlotId ?? target.timeSlotId,
    };

    await this.validateTargetRef(merged);
    await this.validateTimeSlot(merged.timeSlotId);
    this.validateDateRange(merged.startDate, merged.endDate);
    this.validateRecurrence(merged);

    const oldValue = instanceToPlain(target);
    this.assignTargetFields(target, dto);
    target.updatedBy = user.id;
    target.updatedAt = new Date();

    if (dto.priority !== undefined) {
      const whereClause: any = {
        targetType: target.targetType,
        id: Not(target.id),
      };
      if (target.targetType === ETargetTypeEnum.DEVICE.code) {
        whereClause.deviceId = target.deviceId;
      } else if (target.targetType === ETargetTypeEnum.BRANCH.code) {
        whereClause.branchId = target.branchId;
      } else if (target.targetType === ETargetTypeEnum.DEVICE_GROUP.code) {
        whereClause.deviceGroupId = target.deviceGroupId;
      }

      const existingTargets = await this.targetRepo.find({
        where: whereClause,
        order: { priority: 'ASC' },
      });
      let currentPriority = target.priority;
      for (const t of existingTargets) {
        if (t.priority === currentPriority) {
          t.priority = currentPriority + 1;
          await this.targetRepo.save(t);
          currentPriority++;
        }
      }
    }

    const saved = await this.targetRepo.save(target);

    await this.actionLogService.create({
      functionId: target.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật lịch phát ${saved.id}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    await this.notifyTargetDevices(saved);
    const warnings = await this.detectScheduleConflicts(saved, saved.id);
    return {
      message: 'Cập nhật lịch phát thành công',
      data: saved,
      warnings,
    };
  }

  async delete(user: UserDto, data: IdDto) {
    const target = await this.targetRepo.findOne({ where: { id: data.id } });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');

    await this.validateApprovedPlaylist(target.playlistId, user.companyId);
    const deviceIds = await this.resolveTargetDeviceIds(target);
    await this.targetRepo.remove(target);
    await this.resolveContentCache.invalidateDevices(deviceIds);

    await this.actionLogService.create({
      functionId: target.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.DELETE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: 'Xóa lịch phát',
      oldValue: instanceToPlain(target),
      newValue: null,
    });

    await this.notifyTargetDevices(target);
    return { message: 'Xóa lịch phát thành công' };
  }

  async findById(user: UserDto, data: IdDto) {
    const target = await this.targetRepo.findOne({
      where: { id: data.id },
      relations: {
        playlist: true,
        timeSlot: true,
        device: true,
        branch: true,
        deviceGroup: true,
      },
    });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');

    if (target.playlist.companyId !== user.companyId) {
      throw new NotFoundException('Không tìm thấy lịch phát');
    }

    return { message: 'Thành công', data: target };
  }

  async listByPlaylist(user: UserDto, dto: ListPlaylistTargetDto) {
    const whereClause: any = {};
    if (dto.playlistId) {
      await this.validateApprovedPlaylist(dto.playlistId, user.companyId);
      whereClause.playlistId = dto.playlistId;
    }
    if (dto.deviceId) whereClause.deviceId = dto.deviceId;
    if (dto.branchId) whereClause.branchId = dto.branchId;
    if (dto.deviceGroupId) whereClause.deviceGroupId = dto.deviceGroupId;

    // Không truyền điều kiện: trả về mọi lịch của công ty, dùng cho màn hình Lịch phát
    if (Object.keys(whereClause).length === 0) {
      whereClause.playlist = {
        companyId: user.companyId,
        isDeleted: false,
        approvalStatus: EApprovalStatusEnum.APPROVED.code,
      };
    }

    const list = await this.targetRepo.find({
      where: whereClause,
      relations: {
        playlist: true,
        timeSlot: true,
        device: true,
        branch: true,
        deviceGroup: true,
      },
      order: { priority: 'ASC', createdAt: 'ASC' },
    });

    return { message: 'Thành công', data: list };
  }

  async toggleStatus(user: UserDto, dto: TogglePlaylistTargetStatusDto) {
    const target = await this.targetRepo.findOne({ where: { id: dto.id } });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');

    await this.validateApprovedPlaylist(target.playlistId, user.companyId);

    const oldValue = instanceToPlain(target);
    target.isActive = dto.isActive;
    target.updatedBy = user.id;
    target.updatedAt = new Date();

    const saved = await this.targetRepo.save(target);

    await this.actionLogService.create({
      functionId: target.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `${dto.isActive ? 'Kích hoạt' : 'Tắt'} lịch phát ${saved.id}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    await this.notifyTargetDevices(saved);
    return { message: 'Cập nhật trạng thái thành công', data: saved };
  }
}
