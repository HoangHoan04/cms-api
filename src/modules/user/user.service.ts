import { Injectable, NotFoundException } from '@nestjs/common';
import { FindOptionsWhere, ILike } from 'typeorm';
import { IdDto, PaginationDto } from '~/dto';
import { UserEntity } from '~/entities';
import { UserRepository, UserRoleRepository } from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';

@Injectable()
export class UserService {
  constructor(
    private readonly repo: UserRepository,
    private readonly userRoleRepo: UserRoleRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<UserEntity> = {};

    if (data.where.username !== undefined)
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
}
