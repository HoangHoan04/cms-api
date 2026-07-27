import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum, EApprovalStatusEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { PlaylistEntity } from '~/entities';
import { LayoutRepository, PlaylistRepository } from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreatePlaylistDto,
  FilterPlaylistDto,
  RejectPlaylistDto,
  UpdatePlaylistDto,
} from './dto';

@Injectable()
export class PlaylistService {
  constructor(
    private readonly repo: PlaylistRepository,
    private readonly layoutRepo: LayoutRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(user: UserDto, data: PaginationDto<FilterPlaylistDto>) {
    const whereCon: FindOptionsWhere<PlaylistEntity> = {
      companyId: user.companyId,
    };

    if (data.where?.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (
      data.where?.approvalStatus !== undefined &&
      data.where.approvalStatus !== ''
    )
      whereCon.approvalStatus = data.where.approvalStatus;
    if (data.where?.layoutId !== undefined)
      whereCon.layoutId = data.where.layoutId;
    if ([true, false].includes(data.where?.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: { layout: true },
      skip: data.skip,
      take: data.take,
      order: { createdAt: 'DESC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id },
      relations: {
        layout: true,
        playlistItems: { media: true },
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy playlist');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreatePlaylistDto) {
    const layout = await this.layoutRepo.findOne({
      where: { id: dto.layoutId, isDeleted: false },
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
    const playlist = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');

    if (playlist.approvalStatus === EApprovalStatusEnum.APPROVED.code) {
      throw new ForbiddenException(
        'Không thể chỉnh sửa playlist đã được phê duyệt. Vui lòng tạo bản nháp mới.',
      );
    }

    if (dto.layoutId && dto.layoutId !== playlist.layoutId) {
      const layout = await this.layoutRepo.findOne({
        where: { id: dto.layoutId, isDeleted: false },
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

  async toggleStatus(user: UserDto, data: IdDto & { isDeleted: boolean }) {
    const playlist = await this.repo.findOne({ where: { id: data.id } });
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
    const playlist = await this.repo.findOne({
      where: { id: data.id, isDeleted: false },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');

    if (playlist.approvalStatus !== EApprovalStatusEnum.DRAFT.code) {
      throw new BadRequestException(
        `Chỉ có thể gửi duyệt khi playlist ở trạng thái bản nháp. Hiện tại: ${playlist.approvalStatus}`,
      );
    }

    if (playlist.approvalStatus === EApprovalStatusEnum.APPROVED.code) {
      throw new ForbiddenException(
        'Không thể gửi duyệt playlist đã được phê duyệt. Vui lòng tạo bản nháp mới.',
      );
    }

    if (playlist.approvalStatus === EApprovalStatusEnum.REJECTED.code) {
      throw new ForbiddenException(
        'Không thể gửi duyệt playlist đã bị từ chối. Không thể gửi yêu cầu duyệt.',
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
    const playlist = await this.repo.findOne({
      where: { id: data.id, isDeleted: false },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');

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
    const playlist = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!playlist) throw new NotFoundException('Không tìm thấy playlist');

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
}
