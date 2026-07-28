import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { EActionLogEnum } from '~/common/enums';
import { UserDto } from '~/dto';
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

  async create(user: UserDto, dto: CreatePlaylistTargetDto) {}

  async update(user: UserDto, dto: UpdatePlaylistTargetDto) {}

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
