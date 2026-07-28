import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum, EApprovalStatusEnum } from '~/common/enums';
import { IdDto, UserDto } from '~/dto';
import { PlaylistItemEntity } from '~/entities';
import {
  LayoutRepository,
  MediaRepository,
  PlaylistItemRepository,
  PlaylistRepository,
} from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import {
  AddPlaylistItemDto,
  ListPlaylistItemDto,
  ReorderPlaylistItemsDto,
  UpdatePlaylistItemDto,
} from './dto';

@Injectable()
export class PlaylistItemService {
  constructor(
    private readonly itemRepo: PlaylistItemRepository,
    private readonly playlistRepo: PlaylistRepository,
    private readonly layoutRepo: LayoutRepository,
    private readonly mediaRepo: MediaRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  private async getOwnedPlaylist(playlistId: string, companyId: string) {
    const playlist = await this.playlistRepo.findOne({
      where: { id: playlistId, companyId, isDeleted: false },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');
    return playlist;
  }

  private async getEditablePlaylist(playlistId: string, companyId: string) {
    const playlist = await this.getOwnedPlaylist(playlistId, companyId);

    if (playlist.approvalStatus === EApprovalStatusEnum.APPROVED.code) {
      throw new ForbiddenException(
        'Không thể thay đổi nội dung playlist đã được phê duyệt.',
      );
    }

    return playlist;
  }

  private async validateZoneId(
    layoutId: string,
    zoneId: string,
  ): Promise<void> {
    const layout = await this.layoutRepo.findOne({ where: { id: layoutId } });
    if (!layout) throw new NotFoundException('Không tìm thấy layout');

    const zones: { id: string }[] = layout.zonesJson || [];
    if (!zones.some((z) => z.id === zoneId)) {
      throw new BadRequestException(
        `Zone "${zoneId}" không tồn tại trong layout. Các zone hợp lệ: ${zones.map((z) => z.id).join(', ') || '(trống)'}`,
      );
    }
  }

  async listByPlaylist(user: UserDto, dto: ListPlaylistItemDto) {
    await this.getOwnedPlaylist(dto.playlistId, user.companyId);

    const list = await this.itemRepo.find({
      where: {
        playlistId: dto.playlistId,
        ...(dto.zoneId ? { zoneId: dto.zoneId } : {}),
      },
      relations: { media: true },
      order: { zoneId: 'ASC', sortOrder: 'ASC' },
    });

    return { message: 'Thành công', data: list };
  }

  async addItem(user: UserDto, dto: AddPlaylistItemDto) {
    const playlist = await this.getEditablePlaylist(
      dto.playlistId,
      user.companyId,
    );
    await this.validateZoneId(playlist.layoutId, dto.zoneId);

    const media = await this.mediaRepo.findOne({
      where: { id: dto.mediaId, companyId: user.companyId, isDeleted: false },
    });
    if (!media) throw new NotFoundException('Không tìm thấy media');

    const item = new PlaylistItemEntity();
    item.id = uuidv4();
    item.playlistId = dto.playlistId;
    item.mediaId = dto.mediaId;
    item.zoneId = dto.zoneId;
    item.sortOrder = dto.sortOrder;
    item.displayDuration = dto.displayDuration;
    item.createdBy = user.id;
    item.createdAt = new Date();

    const saved = await this.itemRepo.save(item);

    await this.actionLogService.create({
      functionId: dto.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Thêm media "${media.name}" vào zone "${dto.zoneId}"`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Thêm media thành công', data: saved };
  }

  async updateItem(user: UserDto, dto: UpdatePlaylistItemDto) {
    const item = await this.itemRepo.findOne({ where: { id: dto.id } });
    if (!item) throw new NotFoundException('Không tìm thấy playlist item');

    const playlist = await this.getEditablePlaylist(
      item.playlistId,
      user.companyId,
    );

    if (dto.zoneId && dto.zoneId !== item.zoneId) {
      await this.validateZoneId(playlist.layoutId, dto.zoneId);
    }

    const oldValue = instanceToPlain(item);
    if (dto.zoneId !== undefined) item.zoneId = dto.zoneId;
    if (dto.sortOrder !== undefined) item.sortOrder = dto.sortOrder;
    if (dto.displayDuration !== undefined)
      item.displayDuration = dto.displayDuration;
    item.updatedBy = user.id;
    item.updatedAt = new Date();

    const saved = await this.itemRepo.save(item);

    await this.actionLogService.create({
      functionId: item.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: 'Cập nhật playlist item',
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async removeItem(user: UserDto, data: IdDto) {
    const item = await this.itemRepo.findOne({ where: { id: data.id } });
    if (!item) throw new NotFoundException('Không tìm thấy playlist item');

    await this.getEditablePlaylist(item.playlistId, user.companyId);
    await this.itemRepo.remove(item);

    await this.actionLogService.create({
      functionId: item.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.DELETE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: 'Xóa media khỏi playlist',
      oldValue: instanceToPlain(item),
      newValue: null,
    });

    return { message: 'Xóa thành công' };
  }

  async reorderItems(user: UserDto, dto: ReorderPlaylistItemsDto) {
    await this.getEditablePlaylist(dto.playlistId, user.companyId);

    const updates = dto.items.map((item) =>
      this.itemRepo.update(
        { id: item.id, playlistId: dto.playlistId },
        {
          sortOrder: item.sortOrder,
          updatedBy: user.id,
          updatedAt: new Date(),
        },
      ),
    );

    await Promise.all(updates);

    await this.actionLogService.create({
      functionId: dto.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: 'Sắp xếp lại thứ tự playlist items',
      oldValue: null,
      newValue: { items: dto.items },
    });

    return { message: 'Sắp xếp lại thành công' };
  }
}
