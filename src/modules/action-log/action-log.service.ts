import { Injectable } from '@nestjs/common';
import { Between, FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { PaginationDto } from '~/dto';
import { ActionLogEntity } from '~/entities';
import { ActionLogRepository } from '~/repositories';
import { ActionLogCreateDto, ActionLogFilterDto } from './action-log.dto';

const SECRET_KEYS = /password|secret|token/i;

@Injectable()
export class ActionLogService {
  constructor(private readonly repo: ActionLogRepository) {}

  async create(dto: ActionLogCreateDto): Promise<ActionLogEntity> {
    const actionLog = this.buildEntity(dto);
    return this.repo.save(actionLog);
  }

  async createList(dtos: ActionLogCreateDto[]): Promise<void> {
    if (!dtos?.length) return;
    const entities = dtos.map((dto) => this.buildEntity(dto));
    await this.repo.insert(entities);
  }

  async pagination(body: PaginationDto<ActionLogFilterDto>) {
    const { skip = 0, take = 10, where = {} } = body;

    const whereCon: FindOptionsWhere<ActionLogEntity> = {};
    if (where.functionId) {
      whereCon.functionId = where.functionId;
    }
    if (where.functionType) {
      whereCon.functionType = where.functionType;
    }
    if (where.actionType) {
      whereCon.actionType = where.actionType;
    }
    if (where.createdByName) {
      whereCon.createdByName = ILike(`%${where.createdByName}%`);
    }
    if (where.description) {
      whereCon.description = ILike(`%${where.description}%`);
    }
    if (where.fromDate || where.toDate) {
      const from = where.fromDate ? new Date(where.fromDate) : new Date(0);
      const to = where.toDate ? new Date(where.toDate) : new Date();
      from.setHours(0, 0, 0, 0);
      to.setHours(23, 59, 59, 999);
      whereCon.createdAt = Between(from, to);
    }

    const [items, total] = await this.repo.findAndCount({
      where: whereCon,
      skip,
      take,
      order: { createdAt: 'DESC' },
    });

    const data = items.map((item) => ({
      ...item,
      oldValue: this.hideSecrets(item.oldValue),
      newValue: this.hideSecrets(item.newValue),
    }));
    return { data, total };
  }

  /** Giá trị cũ, mới lưu nguyên bản ghi nên có thể kèm mật khẩu đã mã hoá */
  private hideSecrets(value: unknown): unknown {
    if (Array.isArray(value)) return value.map((v) => this.hideSecrets(v));
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !SECRET_KEYS.test(key))
        .map(([key, v]) => [key, this.hideSecrets(v)]),
    );
  }

  private buildEntity(dto: ActionLogCreateDto): ActionLogEntity {
    const entity = new ActionLogEntity();
    entity.id = uuidv4();
    entity.createdByCode = dto.createdByCode;
    entity.createdByName = dto.createdByName;
    entity.createdNote = dto.createdNote;
    entity.actionType = dto.actionType;
    entity.functionId = dto.functionId;
    entity.functionType = dto.functionType;
    entity.oldValue = dto.oldValue;
    entity.newValue = dto.newValue;
    entity.ipAddress = dto.ipAddress;
    entity.description = dto.description;
    return entity;
  }
}
