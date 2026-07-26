import { Injectable, NotFoundException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DeviceEntity } from '~/entities';
import { DeviceRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import {
  CreateDeviceDto,
  FilterDeviceDto,
  UpdateDeviceDto,
} from './dto';

@Injectable()
export class DeviceService {
  constructor(
    private readonly repo: DeviceRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto<FilterDeviceDto>) {
    const whereCon: FindOptionsWhere<DeviceEntity> = {};

    if (data.where.name !== undefined)
      whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.deviceCode !== undefined)
      whereCon.deviceCode = ILike(`%${data.where.deviceCode}%`);
    if (data.where.ipAddress !== undefined)
      whereCon.ipAddress = ILike(`%${data.where.ipAddress}%`);
    if (data.where.branchId !== undefined)
      whereCon.branchId = data.where.branchId;
    if (data.where.groupId !== undefined)
      whereCon.groupId = data.where.groupId;
    if (data.where.status !== undefined) whereCon.status = data.where.status;
    if (data.where.osType !== undefined) whereCon.osType = data.where.osType;
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: {
        branch: true,
        deviceGroup: true,
        credentials: true,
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
        deviceGroup: true,
        credentials: true,
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy thiết bị');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateDeviceDto) {
    const device = new DeviceEntity();
    device.id = uuidv4();
    device.branchId = dto.branchId;
    device.groupId = dto.groupId;
    device.name = dto.name;
    device.deviceCode = dto.deviceCode;
    device.osType = dto.osType;
    device.appVersion = dto.appVersion;
    device.ipAddress = dto.ipAddress;
    device.screenResolution = dto.screenResolution;
    device.orientation = dto.orientation;
    device.createdBy = user.id;
    device.createdAt = new Date();

    const saved = await this.repo.save(device);

    const actionLogDto: ActionLogCreateDto = {
      functionId: device.id,
      functionType: 'DeviceEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới thiết bị: ${device.name} `,
      oldValue: null,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return {
      message: 'Tạo thiết bị thành công',
      data: saved,
    };
  }

  async update(dto: UpdateDeviceDto, user: UserDto) {
    const device = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const oldValue = instanceToPlain(device);

    device.updatedBy = user.id;
    device.updatedAt = new Date();
    if (dto.branchId !== undefined) device.branchId = dto.branchId;
    if (dto.groupId !== undefined) device.groupId = dto.groupId;
    if (dto.name !== undefined) device.name = dto.name;
    if (dto.deviceCode !== undefined) device.deviceCode = dto.deviceCode;
    if (dto.osType !== undefined) device.osType = dto.osType;
    if (dto.appVersion !== undefined) device.appVersion = dto.appVersion;
    if (dto.ipAddress !== undefined) device.ipAddress = dto.ipAddress;
    if (dto.screenResolution !== undefined)
      device.screenResolution = dto.screenResolution;
    if (dto.orientation !== undefined) device.orientation = dto.orientation;

    const saved = await this.repo.save(device);

    const actionLogDto: ActionLogCreateDto = {
      functionId: device.id,
      functionType: 'DeviceEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật thiết bị: ${device.name} `,
      oldValue: oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const device = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!device) throw new NotFoundException('Không tìm thấy thiết bị');

    const oldValue = instanceToPlain(device);

    const isActivate = device.isDeleted;
    device.isDeleted = !device.isDeleted;
    device.updatedBy = user.id;
    device.updatedAt = new Date();

    const saved = await this.repo.save(device);

    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.code
      : EActionLogEnum.DEACTIVATE.code;

    const actionLogDto: ActionLogCreateDto = {
      functionId: device.id,
      functionType: 'DeviceEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} thiết bị: ${device.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);

    return {
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} thành công`,
      data: saved,
    };
  }

  async selectBox() {
    const list = await this.repo.find({
      where: { isDeleted: false },
      select: {
        id: true,
        name: true,
        deviceCode: true,
      },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
