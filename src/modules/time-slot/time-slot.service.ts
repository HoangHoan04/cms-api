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
import { TimeSlotEntity } from '~/entities';
import { TimeSlotRepository } from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';
import { CreateTimeSlotDto, FilterTimeSlotDto, UpdateTimeSlotDto } from './dto';

@Injectable()
export class TimeSlotService {
  constructor(
    private readonly repo: TimeSlotRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  private validateTimeRange(startTime: string, endTime: string): void {
    if (!startTime || !endTime) {
      throw new BadRequestException('startTime và endTime không được để trống');
    }
    const timeReg = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/;
    if (!timeReg.test(startTime) || !timeReg.test(endTime)) {
      throw new BadRequestException('Thời gian bắt đầu hoặc kết thúc không đúng định dạng HH:mm:ss');
    }
    if (startTime >= endTime) {
      throw new BadRequestException('Thời gian bắt đầu phải trước thời gian kết thúc');
    }
  }

  async pagination(data: PaginationDto<FilterTimeSlotDto>) {
    const whereCon: FindOptionsWhere<TimeSlotEntity> = {};

    if (data.where?.name) whereCon.name = ILike(`%${data.where.name}%`);
    if ([true, false].includes(data.where?.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      skip: data.skip,
      take: data.take,
      order: { startTime: 'ASC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({ where: { id: data.id } });
    if (!item) throw new NotFoundException('Không tìm thấy khung giờ phát');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateTimeSlotDto) {
    this.validateTimeRange(dto.startTime, dto.endTime);

    const entity = new TimeSlotEntity();
    entity.id = uuidv4();
    entity.name = dto.name;
    entity.startTime = dto.startTime;
    entity.endTime = dto.endTime;
    entity.description = dto.description;
    entity.exceptions = dto.exceptions ?? null;
    entity.createdBy = user.id;
    entity.createdAt = new Date();

    const saved = await this.repo.save(entity);

    await this.actionLogService.create({
      functionId: entity.id,
      functionType: 'TimeSlotEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Tạo mới khung giờ phát: ${entity.name}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Tạo khung giờ phát thành công', data: saved };
  }

  async update(dto: UpdateTimeSlotDto, user: UserDto) {
    const entity = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!entity) throw new NotFoundException('Không tìm thấy khung giờ phát');

    const startTime = dto.startTime ?? entity.startTime;
    const endTime = dto.endTime ?? entity.endTime;
    this.validateTimeRange(startTime, endTime);

    const oldValue = instanceToPlain(entity);

    if (dto.name !== undefined) entity.name = dto.name;
    if (dto.startTime !== undefined) entity.startTime = dto.startTime;
    if (dto.endTime !== undefined) entity.endTime = dto.endTime;
    if (dto.description !== undefined) entity.description = dto.description;
    if (dto.exceptions !== undefined) entity.exceptions = dto.exceptions;
    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);

    await this.actionLogService.create({
      functionId: entity.id,
      functionType: 'TimeSlotEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Cập nhật khung giờ phát: ${entity.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const entity = await this.repo.findOne({ where: { id: data.id } });
    if (!entity) throw new NotFoundException('Không tìm thấy khung giờ phát');

    const oldValue = instanceToPlain(entity);
    entity.isDeleted = !entity.isDeleted;
    entity.updatedBy = user.id;
    entity.updatedAt = new Date();

    const saved = await this.repo.save(entity);
    const statusText = entity.isDeleted ? 'Vô hiệu hóa' : 'Kích hoạt';

    await this.actionLogService.create({
      functionId: entity.id,
      functionType: 'TimeSlotEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `${statusText} khung giờ phát: ${entity.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    });

    return { message: `${statusText} thành công`, data: saved };
  }

  async selectBox() {
    const list = await this.repo.find({
      where: { isDeleted: false },
      select: {
        id: true,
        name: true,
        startTime: true,
        endTime: true,
      },
      order: { startTime: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
