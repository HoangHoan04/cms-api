import { Injectable, NotFoundException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { EActionLogEnum } from '~/common/enums/action-log.enum';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { UserEntity } from '~/entities';
import { UserRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';

@Injectable()
export class UserService {
  constructor(
    private readonly repo: UserRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<UserEntity> = {};

    if (data.where.username)
      whereCon.username = ILike(`%${data.where.username}%`);
    if (data.where.companyId !== undefined)
      whereCon.companyId = data.where.companyId;
    if (data.where.branchId !== undefined)
      whereCon.branchId = data.where.branchId;
    if (data.where.status !== undefined) whereCon.status = data.where.status;
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: { employee: true },
      skip: data.skip,
      take: data.take,
      order: { createdAt: 'DESC' },
    });

    const mapped = list.map((u) => {
      const { password, ...rest } = u;
      return rest;
    });

    return { data: mapped, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id },
      relations: { employee: true },
    });
    if (!item) throw new NotFoundException('Không tìm thấy người dùng');
    const { password, ...rest } = item;
    return { message: 'Thành công', data: rest };
  }

  async selectBox() {
    const list = await this.repo.find({
      where: { isDeleted: false, status: 'ACTIVE' },
      select: { id: true, username: true, fullName: true } as any,
      order: { username: 'ASC' },
    });
    return {
      message: 'Thành công',
      data: list.map((u) => ({
        id: u.id,
        code: u.username,
        name: u.fullName || u.username,
      })),
    };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const userEntity = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!userEntity) throw new NotFoundException('Không tìm thấy người dùng');

    const oldValue = instanceToPlain(userEntity);

    const isActivate = userEntity.isDeleted;
    userEntity.isDeleted = !userEntity.isDeleted;
    userEntity.updatedBy = user.id;
    userEntity.updatedAt = new Date();

    const saved = await this.repo.save(userEntity);

    const statusText = isActivate
      ? EActionLogEnum.UNLOCK.name
      : EActionLogEnum.LOCK.name;

    const actionLogDto: ActionLogCreateDto = {
      functionId: userEntity.id,
      functionType: 'UserEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} người dùng: ${userEntity.username}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);

    return {
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} người dùng ${userEntity.username} thành công`,
      data: saved,
    };
  }
}
