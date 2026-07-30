import { Injectable, NotFoundException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { ScreenResolutionEntity } from '~/entities';
import { ScreenResolutionRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreateScreenResolutionDto,
  FilterScreenResolutionDto,
  UpdateScreenResolutionDto,
} from './dto';

@Injectable()
export class ScreenResolutionService {
  constructor(
    private readonly repo: ScreenResolutionRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto<FilterScreenResolutionDto>) {
    const whereCon: FindOptionsWhere<ScreenResolutionEntity> = {};

    if (data.where.value) whereCon.value = ILike(`%${data.where.value}%`);
    if (data.where.label) whereCon.label = ILike(`%${data.where.label}%`);
    if (data.where.orientation) whereCon.orientation = data.where.orientation;
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      skip: data.skip,
      take: data.take,
      order: { value: 'ASC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!item) throw new NotFoundException('Không tìm thấy độ phân giải');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateScreenResolutionDto) {
    const entity = new ScreenResolutionEntity();
    entity.id = uuidv4();
    entity.value = dto.value;
    entity.label = dto.label;
    entity.width = dto.width;
    entity.height = dto.height;
    entity.orientation = dto.orientation;
    entity.createdBy = user.id;
    entity.createdAt = new Date();

    const saved = await this.repo.save(entity);

    const actionLogDto: ActionLogCreateDto = {
      functionId: entity.id,
      functionType: 'ScreenResolutionEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới độ phân giải: ${entity.label} `,
      oldValue: null,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return {
      message: 'Tạo độ phân giải thành công',
      data: saved,
    };
  }

  async update(dto: UpdateScreenResolutionDto, user: UserDto) {
    const entity = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!entity) throw new NotFoundException('Không tìm thấy độ phân giải');

    const oldValue = instanceToPlain(entity);

    entity.updatedBy = user.id;
    entity.updatedAt = new Date();
    if (dto.value !== undefined) entity.value = dto.value;
    if (dto.label !== undefined) entity.label = dto.label;
    if (dto.width !== undefined) entity.width = dto.width;
    if (dto.height !== undefined) entity.height = dto.height;
    if (dto.orientation !== undefined) entity.orientation = dto.orientation;

    const saved = await this.repo.save(entity);

    const actionLogDto: ActionLogCreateDto = {
      functionId: entity.id,
      functionType: 'ScreenResolutionEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật độ phân giải: ${entity.label} `,
      oldValue: oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const entity = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!entity) throw new NotFoundException('Không tìm thấy độ phân giải');

    const oldValue = instanceToPlain(entity);

    const isActivate = entity.isDeleted;
    entity.isDeleted = !entity.isDeleted;
    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);

    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.name
      : EActionLogEnum.DEACTIVATE.name;

    const actionLogDto: ActionLogCreateDto = {
      functionId: entity.id,
      functionType: 'ScreenResolutionEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} độ phân giải: ${entity.label}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);

    return {
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} độ phân giải ${entity.label} thành công`,
      data: saved,
    };
  }

  async selectBox() {
    const list = await this.repo.find({
      where: { isDeleted: false },
      select: {
        id: true,
        value: true,
        label: true,
        width: true,
        height: true,
        orientation: true,
      },
      order: { value: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
