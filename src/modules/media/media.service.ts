import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { MediaEntity } from '~/entities';
import { MediaRepository } from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreateMediaDto,
  FilterMediaDto,
  UpdateMediaDto,
  UpdateMediaStatusDto,
} from './dto';

@Injectable()
export class MediaService {
  constructor(
    private readonly repo: MediaRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(user: UserDto, data: PaginationDto<FilterMediaDto>) {
    const whereCon: FindOptionsWhere<MediaEntity> = {
      companyId: user.companyId,
    };

    if (data.where?.name !== undefined && data.where.name !== '')
      whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where?.fileType !== undefined && data.where.fileType !== '')
      whereCon.fileType = data.where.fileType;
    if ([true, false].includes(data.where?.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      skip: data.skip,
      take: data.take,
      order: { createdAt: 'DESC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({ where: { id: data.id } });
    if (!item) throw new NotFoundException('Không tìm thấy media');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateMediaDto) {
    const media = new MediaEntity();
    media.id = uuidv4();
    media.companyId = user.companyId;
    media.name = dto.name;
    media.fileUrl = dto.fileUrl;
    media.fileType = dto.fileType;
    media.fileSize = dto.fileSize;
    media.duration = dto.duration ?? 0;
    media.checksum = dto.checksum;
    media.createdBy = user.id;
    media.createdAt = new Date();

    const saved = await this.repo.save(media);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'MediaEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Tạo mới media: ${saved.name}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Tạo media thành công', data: saved };
  }

  async update(user: UserDto, dto: UpdateMediaDto) {
    const media = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!media) throw new NotFoundException('Không tìm thấy media');

    const oldValue = instanceToPlain(media);

    if (dto.name !== undefined) media.name = dto.name;
    if (dto.duration !== undefined) media.duration = dto.duration;
    if (dto.checksum !== undefined) media.checksum = dto.checksum;
    media.updatedBy = user.id;
    media.updatedAt = new Date();

    const saved = await this.repo.save(media);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'MediaEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật media: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(user: UserDto, data: UpdateMediaStatusDto) {
    const media = await this.repo.findOne({ where: { id: data.id } });
    if (!media) throw new NotFoundException('Không tìm thấy media');

    const oldValue = instanceToPlain(media);
    media.isDeleted = data.isDeleted;
    media.updatedBy = user.id;
    media.updatedAt = new Date();

    const saved = await this.repo.save(media);

    const statusText = data.isDeleted
      ? EActionLogEnum.DEACTIVATE.code
      : EActionLogEnum.ACTIVATE.code;

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'MediaEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `${statusText} media: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật trạng thái thành công', data: saved };
  }

  async selectBox(user: UserDto) {
    const list = await this.repo.find({
      where: { companyId: user.companyId, isDeleted: false },
      select: { id: true, name: true, fileUrl: true, fileType: true, duration: true },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
