import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike, In } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum, EApprovalStatusEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { PlaylistEntity } from '~/entities';
import {
  LayoutRepository,
  PlaylistRepository,
  UserRepository,
} from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreatePlaylistDto,
  FilterPlaylistDto,
  RejectPlaylistDto,
  UpdatePlaylistDto,
  UpdatePlaylistStatusDto,
} from './dto';

@Injectable()
export class PlaylistService {
  constructor(
    private readonly repo: PlaylistRepository,
    private readonly layoutRepo: LayoutRepository,
    private readonly userRepo: UserRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  private async findOwnedPlaylist(
    id: string,
    companyId: string,
    isDeleted = false,
  ): Promise<PlaylistEntity> {
    const playlist = await this.repo.findOne({
      where: { id, companyId, isDeleted },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');
    return playlist;
  }

  async pagination(user: UserDto, data: PaginationDto<FilterPlaylistDto>) {
    const whereCon: FindOptionsWhere<PlaylistEntity> = {
      companyId: user.companyId,
    };

    if (data.where?.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where?.approvalStatus)
      whereCon.approvalStatus = data.where.approvalStatus;
    if (data.where?.layoutId) whereCon.layoutId = data.where.layoutId;
    if ([true, false].includes(data.where?.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: { layout: true },
      skip: data.skip,
      take: data.take,
      order: { createdAt: 'DESC' },
    });

    return { data: await this.attachSummary(list), total };
  }

  /**
   * Bổ sung thông tin tóm tắt cho danh sách: số media, ảnh đại diện,
   * số lịch phát đang bật và tên người tạo.
   */
  private async attachSummary(list: PlaylistEntity[]) {
    if (!list.length) return [];
    const ids = list.map((p) => p.id);
    const creatorIds = [...new Set(list.map((p) => p.createdBy).filter(Boolean))];

    const [details, creators] = await Promise.all([
      this.repo.find({
        where: { id: In(ids) },
        relations: {
          playlistItems: { media: true },
          playlistTargets: { timeSlot: true },
        },
      }),
      creatorIds.length
        ? this.userRepo.find({
            where: { id: In(creatorIds) },
            select: { id: true, fullName: true, username: true },
          })
        : [],
    ]);
    const detailById = new Map(details.map((d) => [d.id, d]));
    const creatorById = new Map(
      creators.map((u) => [u.id, u.fullName || u.username] as const),
    );

    return list.map((playlist) => {
      const detail = detailById.get(playlist.id);
      const items = [...(detail?.playlistItems ?? [])].sort(
        (a, b) =>
          a.zoneId.localeCompare(b.zoneId) || a.sortOrder - b.sortOrder,
      );
      const visual = items.find((i) =>
        ['IMAGE', 'VIDEO'].includes(i.media?.fileType),
      )?.media;
      const targets = (detail?.playlistTargets ?? []).filter((t) => t.isActive);

      return {
        ...playlist,
        itemCount: items.length,
        targetCount: targets.length,
        timeSlots: targets
          .filter((t) => t.timeSlot)
          .map((t) => ({
            startTime: t.timeSlot.startTime,
            endTime: t.timeSlot.endTime,
          })),
        thumbnail: visual
          ? { fileUrl: visual.fileUrl, fileType: visual.fileType }
          : null,
        createdByName: creatorById.get(playlist.createdBy) ?? null,
      };
    });
  }

  async findById(user: UserDto, data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id, companyId: user.companyId },
      relations: {
        layout: true,
        playlistItems: { media: true },
        playlistTargets: {
          timeSlot: true,
          device: true,
          branch: true,
          deviceGroup: true,
        },
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy playlist');

    if (item.playlistItems?.length) {
      item.playlistItems.sort(
        (a, b) => a.zoneId.localeCompare(b.zoneId) || a.sortOrder - b.sortOrder,
      );
    }
    if (item.playlistTargets?.length) {
      item.playlistTargets.sort(
        (a, b) => b.priority - a.priority || a.createdAt.getTime() - b.createdAt.getTime(),
      );
    }

    const creator = await this.userRepo.findOne({
      where: { id: item.createdBy },
      select: { id: true, fullName: true, username: true },
    });
    const createdByName = creator?.fullName || creator?.username || null;

    return { message: 'Thành công', data: { ...item, createdByName } };
  }

  async create(user: UserDto, dto: CreatePlaylistDto) {
    const layout = await this.layoutRepo.findOne({
      where: { id: dto.layoutId, companyId: user.companyId, isDeleted: false },
    });
    if (!layout) throw new NotFoundException('Không tìm thấy layout');

    const playlist = new PlaylistEntity();
    playlist.id = uuidv4();
    playlist.companyId = user.companyId;
    playlist.name = dto.name;
    playlist.layoutId = dto.layoutId;
    playlist.approvalStatus = EApprovalStatusEnum.DRAFT.code;
    playlist.createdBy = user.id;
    playlist.createdAt = new Date();

    const saved = await this.repo.save(playlist);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Tạo mới playlist: ${saved.name}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Tạo playlist thành công', data: saved };
  }

  async update(user: UserDto, dto: UpdatePlaylistDto) {
    const playlist = await this.findOwnedPlaylist(dto.id, user.companyId);

    if (playlist.approvalStatus === EApprovalStatusEnum.APPROVED.code) {
      throw new ForbiddenException(
        'Không thể chỉnh sửa playlist đã được phê duyệt. Vui lòng tạo bản nháp mới.',
      );
    }

    if (dto.layoutId && dto.layoutId !== playlist.layoutId) {
      const layout = await this.layoutRepo.findOne({
        where: {
          id: dto.layoutId,
          companyId: user.companyId,
          isDeleted: false,
        },
      });
      if (!layout) throw new NotFoundException('Không tìm thấy layout');
    }

    const oldValue = instanceToPlain(playlist);
    if (dto.name !== undefined) playlist.name = dto.name;
    if (dto.layoutId !== undefined) playlist.layoutId = dto.layoutId;
    playlist.updatedBy = user.id;
    playlist.updatedAt = new Date();

    const saved = await this.repo.save(playlist);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật playlist: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(user: UserDto, data: UpdatePlaylistStatusDto) {
    const playlist = await this.repo.findOne({
      where: { id: data.id, companyId: user.companyId },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');

    const oldValue = instanceToPlain(playlist);
    playlist.isDeleted = data.isDeleted;
    playlist.updatedBy = user.id;
    playlist.updatedAt = new Date();

    const saved = await this.repo.save(playlist);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `${data.isDeleted ? 'Ngưng' : 'Kích hoạt'} playlist: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật trạng thái thành công', data: saved };
  }

  async submitApproval(user: UserDto, data: IdDto) {
    const playlist = await this.findOwnedPlaylist(data.id, user.companyId);

    if (playlist.approvalStatus !== EApprovalStatusEnum.DRAFT.code &&
        playlist.approvalStatus !== EApprovalStatusEnum.REJECTED.code) {
      throw new BadRequestException(
        `Chỉ có thể gửi duyệt khi playlist ở trạng thái bản nháp hoặc bị từ chối. Hiện tại: ${playlist.approvalStatus}`,
      );
    }

    const oldValue = instanceToPlain(playlist);
    playlist.approvalStatus = EApprovalStatusEnum.PENDING_APPROVAL.code;
    playlist.updatedBy = user.id;
    playlist.updatedAt = new Date();

    const saved = await this.repo.save(playlist);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Gửi duyệt playlist: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Đã gửi yêu cầu phê duyệt', data: saved };
  }

  async approve(user: UserDto, data: IdDto) {
    const playlist = await this.findOwnedPlaylist(data.id, user.companyId);

    if (playlist.approvalStatus !== EApprovalStatusEnum.PENDING_APPROVAL.code) {
      throw new BadRequestException(
        `Chỉ có thể phê duyệt khi playlist ở trạng thái chờ duyệt. Hiện tại: ${playlist.approvalStatus}`,
      );
    }

    const oldValue = instanceToPlain(playlist);
    playlist.approvalStatus = EApprovalStatusEnum.APPROVED.code;
    playlist.approvedBy = user.id;
    playlist.approvedAt = new Date();
    playlist.updatedBy = user.id;
    playlist.updatedAt = new Date();

    const saved = await this.repo.save(playlist);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.APPROVE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Phê duyệt playlist: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Phê duyệt thành công', data: saved };
  }

  async reject(user: UserDto, dto: RejectPlaylistDto) {
    const playlist = await this.findOwnedPlaylist(dto.id, user.companyId);

    if (playlist.approvalStatus !== EApprovalStatusEnum.PENDING_APPROVAL.code) {
      throw new BadRequestException(
        `Chỉ có thể từ chối khi playlist ở trạng thái chờ duyệt. Hiện tại: ${playlist.approvalStatus}`,
      );
    }

    const oldValue = instanceToPlain(playlist);
    playlist.approvalStatus = EApprovalStatusEnum.REJECTED.code;
    playlist.updatedBy = user.id;
    playlist.updatedAt = new Date();

    const saved = await this.repo.save(playlist);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'PlaylistEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Từ chối playlist: ${saved.name}. Lý do: ${dto.reason || 'Không rõ'}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Đã từ chối playlist', data: saved };
  }

  async selectBox(user: UserDto) {
    const list = await this.repo.find({
      where: {
        companyId: user.companyId,
        isDeleted: false,
        approvalStatus: EApprovalStatusEnum.APPROVED.code,
      },
      select: {
        id: true,
        name: true,
        layoutId: true,
        approvalStatus: true,
      },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
