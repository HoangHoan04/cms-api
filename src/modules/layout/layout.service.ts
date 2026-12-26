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
import { LayoutEntity } from '~/entities';
import { LayoutRepository } from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreateLayoutDto,
  FilterLayoutDto,
  UpdateLayoutDto,
  UpdateLayoutStatusDto,
  ZoneDto,
} from './dto';

@Injectable()
export class LayoutService {
  constructor(
    private readonly repo: LayoutRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  private validateZones(zones: ZoneDto[]): void {
    if (!zones || zones.length === 0) {
      throw new BadRequestException('Layout phải có ít nhất 1 zone');
    }

    const ids = zones.map((z) => z.id);
    const uniqueIds = new Set(ids);
    if (uniqueIds.size !== ids.length) {
      throw new BadRequestException('Zone ID phải là duy nhất trong layout');
    }
  }

  async pagination(user: UserDto, data: PaginationDto<FilterLayoutDto>) {
    const whereCon: FindOptionsWhere<LayoutEntity> = {
      companyId: user.companyId,
    };

    if (data.where?.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where?.orientation !== undefined && data.where.orientation !== '')
      whereCon.orientation = data.where.orientation;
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
    if (!item) throw new NotFoundException('Không tìm thấy layout');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateLayoutDto) {
    this.validateZones(dto.zonesJson);

    const layout = new LayoutEntity();
    layout.id = uuidv4();
    layout.companyId = user.companyId;
    layout.name = dto.name;
    layout.orientation = dto.orientation;
    if (dto.width !== undefined) layout.width = dto.width;
    if (dto.height !== undefined) layout.height = dto.height;
    layout.zonesJson = dto.zonesJson;
    layout.createdBy = user.id;
    layout.createdAt = new Date();

    const saved = await this.repo.save(layout);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'LayoutEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Tạo mới layout: ${saved.name}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Tạo layout thành công', data: saved };
  }

  async update(user: UserDto, dto: UpdateLayoutDto) {
    const layout = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!layout) throw new NotFoundException('Không tìm thấy layout');

    if (dto.zonesJson) this.validateZones(dto.zonesJson);

    const oldValue = instanceToPlain(layout);

    if (dto.name !== undefined) layout.name = dto.name;
    if (dto.orientation !== undefined) layout.orientation = dto.orientation;
    if (dto.width !== undefined) layout.width = dto.width;
    if (dto.height !== undefined) layout.height = dto.height;
    if (dto.zonesJson !== undefined) layout.zonesJson = dto.zonesJson;
    layout.updatedBy = user.id;
    layout.updatedAt = new Date();

    const saved = await this.repo.save(layout);

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'LayoutEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật layout: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(user: UserDto, data: UpdateLayoutStatusDto) {
    const layout = await this.repo.findOne({ where: { id: data.id } });
    if (!layout) throw new NotFoundException('Không tìm thấy layout');

    const oldValue = instanceToPlain(layout);
    layout.isDeleted = data.isDeleted;
    layout.updatedBy = user.id;
    layout.updatedAt = new Date();

    const saved = await this.repo.save(layout);

    const statusText = data.isDeleted
      ? EActionLogEnum.DEACTIVATE.code
      : EActionLogEnum.ACTIVATE.code;

    await this.actionLogService.create({
      functionId: saved.id,
      functionType: 'LayoutEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `${statusText} layout: ${saved.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật trạng thái thành công', data: saved };
  }

  async selectBox(user: UserDto) {
    const list = await this.repo.find({
      where: { companyId: user.companyId, isDeleted: false },
      select: {
        id: true,
        name: true,
        orientation: true,
        width: true,
        height: true,
        zonesJson: true,
      },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
