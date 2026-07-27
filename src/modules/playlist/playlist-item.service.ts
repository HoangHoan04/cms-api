import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum, EApprovalStatusEnum } from '~/common/enums';
import { UserDto } from '~/dto';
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

  private async validateZoneId(
    layoutId: string,
    zoneId: string,
  ): Promise<void> {
    const layout = await this.layoutRepo.findOne({ where: { id: layoutId } });
    if (!layout) throw new NotFoundException('Không tìm thấy layout');

    const zones: { id: string }[] = layout.zonesJson || [];
    const zoneExists = zones.some((z) => z.id === zoneId);
    if (!zoneExists) {
      throw new BadRequestException(
        `Zone "${zoneId}" không tồn tại trong layout. Các zone hợp lệ: ${zones.map((z) => z.id).join(', ')}`,
      );
    }
  }

  private async guardApprovedPlaylist(playlistId: string): Promise<void> {
    const playlist = await this.playlistRepo.findOne({
      where: { id: playlistId },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');
    if (playlist.approvalStatus === EApprovalStatusEnum.APPROVED.code) {
      throw new ForbiddenException(
        'Không thể thay đổi nội dung playlist đã được phê duyệt.',
      );
    }
  }

  async addItem(user: UserDto, dto: AddPlaylistItemDto) {
    await this.guardApprovedPlaylist(dto.playlistId);

    const playlist = await this.playlistRepo.findOne({
      where: { id: dto.playlistId },
    });
    await this.validateZoneId(playlist.layoutId, dto.zoneId);

    const media = await this.mediaRepo.findOne({
      where: { id: dto.mediaId, isDeleted: false },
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

    await this.guardApprovedPlaylist(item.playlistId);

    if (dto.zoneId && dto.zoneId !== item.zoneId) {
      const playlist = await this.playlistRepo.findOne({
        where: { id: item.playlistId },
      });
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
      createdNote: `Cập nhật playlist item`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async removeItem(user: UserDto, itemId: string) {
    const item = await this.itemRepo.findOne({ where: { id: itemId } });
    if (!item) throw new NotFoundException('Không tìm thấy playlist item');

    await this.guardApprovedPlaylist(item.playlistId);

    await this.itemRepo.remove(item);

    await this.actionLogService.create({
      functionId: item.playlistId,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.DELETE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Xóa media khỏi playlist`,
      oldValue: instanceToPlain(item),
      newValue: null,
    });

    return { message: 'Xóa thành công' };
  }

  async reorderItems(user: UserDto, dto: ReorderPlaylistItemsDto) {
    await this.guardApprovedPlaylist(dto.playlistId);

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

    return { message: 'Sắp xếp lại thành công' };
  }
}
