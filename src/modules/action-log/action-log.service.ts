import { Injectable } from '@nestjs/common';
import { FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { PaginationDto } from '~/dto';
import { ActionLogEntity } from '~/entities';
import { ActionLogRepository } from '~/repositories';
import { ActionLogCreateDto, ActionLogFilterDto } from './action-log.dto';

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

  async pagination(data: PaginationDto<ActionLogFilterDto>) {
    const { skip = 0, take = 10, where } = data;

    const whereCon: FindOptionsWhere<ActionLogEntity> = {
      functionId: where.functionId,
      functionType: where.functionType,
    };
    if (where.actionType) {
      whereCon.actionType = where.actionType;
    }
    if (where.createdByName) {
      whereCon.createdByName = where.createdByName;
    }

    const [items, total] = await this.repo.findAndCount({
      where: whereCon,
      skip,
      take,
      order: { createdAt: 'DESC' },
    });

    return { data: items, total };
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
