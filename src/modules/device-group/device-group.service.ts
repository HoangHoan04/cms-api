import { Injectable, NotFoundException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DeviceGroupEntity } from '~/entities';
import { DeviceGroupRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreateDeviceGroupDto,
  FilterDeviceGroupDto,
  UpdateDeviceGroupDto,
} from './dto';

@Injectable()
export class DeviceGroupService {
  constructor(
    private readonly repo: DeviceGroupRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto<FilterDeviceGroupDto>) {
    const whereCon: FindOptionsWhere<DeviceGroupEntity> = {};

    if (data.where.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.branchId !== undefined)
      whereCon.branchId = data.where.branchId;
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: {
        branch: true,
        devices: true,
      },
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
        branch: true,
        devices: true,
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy nhóm thiết bị');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateDeviceGroupDto) {
    const group = new DeviceGroupEntity();
    group.id = uuidv4();
    group.branchId = dto.branchId;
    group.code = dto.code;
    group.name = dto.name;
    group.description = dto.description;
    group.createdBy = user.id;
    group.createdAt = new Date();

    const saved = await this.repo.save(group);

    const actionLogDto: ActionLogCreateDto = {
      functionId: group.id,
      functionType: 'DeviceGroupEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới nhóm thiết bị: ${group.name} `,
      oldValue: null,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return {
      message: 'Tạo nhóm thiết bị thành công',
      data: saved,
    };
  }

  async update(dto: UpdateDeviceGroupDto, user: UserDto) {
    const group = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!group) throw new NotFoundException('Không tìm thấy nhóm thiết bị');

    const oldValue = instanceToPlain(group);

    group.updatedBy = user.id;
    group.updatedAt = new Date();

    if (dto.branchId !== undefined) group.branchId = dto.branchId;
    if (dto.code !== undefined) group.code = dto.code;
    if (dto.name !== undefined) group.name = dto.name;
    if (dto.description !== undefined) group.description = dto.description;

    const saved = await this.repo.save(group);

    const actionLogDto: ActionLogCreateDto = {
      functionId: group.id,
      functionType: 'DeviceGroupEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật nhóm thiết bị: ${group.name} `,
      oldValue: oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const group = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!group) throw new NotFoundException('Không tìm thấy nhóm thiết bị');

    const oldValue = instanceToPlain(group);

    const isActivate = group.isDeleted;
    group.isDeleted = !group.isDeleted;
    group.updatedBy = user.id;
    group.updatedAt = new Date();

    const saved = await this.repo.save(group);

    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.name
      : EActionLogEnum.DEACTIVATE.name;

    const actionLogDto: ActionLogCreateDto = {
      functionId: group.id,
      functionType: 'DeviceGroupEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} nhóm thiết bị: ${group.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);

    return {
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} nhóm thiết bị ${group.name} thành công`,
      data: saved,
    };
  }

  async selectBox() {
    const list = await this.repo.find({
      where: { isDeleted: false },
      select: {
        id: true,
        name: true,
      },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
