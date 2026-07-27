import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum, EApprovalStatusEnum } from '~/common/enums';
import { UserDto } from '~/dto';
import { PlaylistTargetEntity } from '~/entities';
import {
  BranchRepository,
  DeviceGroupRepository,
  DeviceRepository,
  PlaylistRepository,
  PlaylistTargetRepository,
} from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreatePlaylistTargetDto,
  ListPlaylistTargetDto,
  UpdatePlaylistTargetDto,
} from './dto';

@Injectable()
export class PlaylistTargetService {
  constructor(
    private readonly targetRepo: PlaylistTargetRepository,
    private readonly playlistRepo: PlaylistRepository,
    private readonly deviceRepo: DeviceRepository,
    private readonly branchRepo: BranchRepository,
    private readonly deviceGroupRepo: DeviceGroupRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  private async validateTarget(dto: CreatePlaylistTargetDto): Promise<void> {
    switch (dto.targetType) {
      case 'DEVICE':
        if (!dto.deviceId)
          throw new BadRequestException(
            'deviceId là bắt buộc khi targetType=DEVICE',
          );
        const device = await this.deviceRepo.findOne({
          where: { id: dto.deviceId },
        });
        if (!device) throw new NotFoundException('Không tìm thấy thiết bị');
        break;
      case 'BRANCH':
        if (!dto.branchId)
          throw new BadRequestException(
            'branchId là bắt buộc khi targetType=BRANCH',
          );
        const branch = await this.branchRepo.findOne({
          where: { id: dto.branchId },
        });
        if (!branch) throw new NotFoundException('Không tìm thấy chi nhánh');
        break;
      case 'DEVICE_GROUP':
        if (!dto.deviceGroupId)
          throw new BadRequestException(
            'deviceGroupId là bắt buộc khi targetType=DEVICE_GROUP',
          );
        const group = await this.deviceGroupRepo.findOne({
          where: { id: dto.deviceGroupId },
        });
        if (!group) throw new NotFoundException('Không tìm thấy nhóm thiết bị');
        break;
      default:
        throw new BadRequestException('targetType không hợp lệ');
    }
  }

  async create(user: UserDto, dto: CreatePlaylistTargetDto) {
    const playlist = await this.playlistRepo.findOne({
      where: { id: dto.playlistId },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');
    if (playlist.approvalStatus !== EApprovalStatusEnum.APPROVED.code) {
      throw new BadRequestException(
        `Chỉ có thể gán lịch phát cho playlist đã được APPROVED. Trạng thái hiện tại: ${playlist.approvalStatus}`,
      );
    }

    await this.validateTarget(dto);

    const target = new PlaylistTargetEntity();
    target.id = uuidv4();
    target.playlistId = dto.playlistId;
    target.targetType = dto.targetType;
    target.deviceId = dto.deviceId;
    target.branchId = dto.branchId;
    target.deviceGroupId = dto.deviceGroupId;
    target.startDate = new Date(dto.startDate) as any;
    target.endDate = new Date(dto.endDate) as any;
    target.startTime = dto.startTime ?? '00:00:00';
    target.endTime = dto.endTime ?? '23:59:59';
    target.repeatDays = dto.repeatDays;
    target.priority = dto.priority ?? 1;
    target.isActive = dto.isActive ?? true;
    target.createdBy = user.id;
    target.createdAt = new Date();

    const saved = await this.targetRepo.save(target);

    await this.actionLogService.create({
      functionId: dto.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Thêm lịch phát cho playlist: ${playlist.name} (${dto.targetType})`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Tạo lịch phát thành công', data: saved };
  }

  async update(user: UserDto, dto: UpdatePlaylistTargetDto) {
    const target = await this.targetRepo.findOne({ where: { id: dto.id } });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');

    const oldValue = instanceToPlain(target);

    if (dto.startDate !== undefined)
      target.startDate = new Date(dto.startDate) as any;
    if (dto.endDate !== undefined)
      target.endDate = new Date(dto.endDate) as any;
    if (dto.startTime !== undefined) target.startTime = dto.startTime;
    if (dto.endTime !== undefined) target.endTime = dto.endTime;
    if (dto.repeatDays !== undefined) target.repeatDays = dto.repeatDays;
    if (dto.priority !== undefined) target.priority = dto.priority;
    if (dto.isActive !== undefined) target.isActive = dto.isActive;
    target.updatedBy = user.id;
    target.updatedAt = new Date();

    const saved = await this.targetRepo.save(target);

    await this.actionLogService.create({
      functionId: target.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật lịch phát`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async delete(user: UserDto, id: string) {
    const target = await this.targetRepo.findOne({ where: { id } });
    if (!target) throw new NotFoundException('Không tìm thấy lịch phát');

    await this.targetRepo.remove(target);

    await this.actionLogService.create({
      functionId: target.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.DELETE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Xóa lịch phát`,
      oldValue: instanceToPlain(target),
      newValue: null,
    });

    return { message: 'Xóa lịch phát thành công' };
  }

  async listByPlaylist(dto: ListPlaylistTargetDto) {
    const list = await this.targetRepo.find({
      where: { playlistId: dto.playlistId },
      relations: { device: true, branch: true, deviceGroup: true },
      order: { priority: 'DESC', createdAt: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
