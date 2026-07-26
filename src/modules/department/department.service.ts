import { Injectable, NotFoundException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DepartmentEntity } from '~/entities';
import { DepartmentRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto';

@Injectable()
export class DepartmentService {
  constructor(
    private readonly repo: DepartmentRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<DepartmentEntity> = {};

    if (data.where.name !== undefined)
      whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.code !== undefined)
      whereCon.code = ILike(`%${data.where.code}%`);
    if (data.where.companyId !== undefined)
      whereCon.companyId = data.where.companyId;
    if (data.where.branchId !== undefined)
      whereCon.branchId = data.where.branchId;
    if (data.where.parentDepartmentId !== undefined)
      whereCon.parentDepartmentId = data.where.parentDepartmentId;
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: {
        employees: true,
        branch: true,
        company: true,
        parentDepartment: true,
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
        employees: true,
        branch: true,
        company: true,
        parentDepartment: true,
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy phòng ban');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateDepartmentDto) {
    const department = new DepartmentEntity();
    department.id = uuidv4();
    department.code = dto.code;
    department.name = dto.name;
    department.companyId = dto.companyId;
    department.branchId = dto.branchId;
    department.parentDepartmentId = dto.parentDepartmentId;
    department.createdBy = user.id;
    department.createdAt = new Date();

    const saved = await this.repo.save(department);

    const actionLogDto: ActionLogCreateDto = {
      functionId: department.id,
      functionType: 'DepartmentEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới phòng ban: ${department.name} `,
      oldValue: null,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return {
      message: 'Tạo phòng ban thành công',
      data: saved,
    };
  }

  async update(dto: UpdateDepartmentDto, user: UserDto) {
    const department = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!department) throw new NotFoundException('Không tìm thấy phòng ban');

    const oldValue = instanceToPlain(department);

    department.updatedBy = user.id;
    department.updatedAt = new Date();
    if (dto.name !== undefined) department.name = dto.name;
    if (dto.code !== undefined) department.code = dto.code;
    if (dto.companyId !== undefined) department.companyId = dto.companyId;
    if (dto.branchId !== undefined) department.branchId = dto.branchId;
    if (dto.parentDepartmentId !== undefined)
      department.parentDepartmentId = dto.parentDepartmentId;

    const saved = await this.repo.save(department);

    const actionLogDto: ActionLogCreateDto = {
      functionId: department.id,
      functionType: 'DepartmentEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật phòng ban: ${department.name} `,
      oldValue: oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const department = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!department) throw new NotFoundException('Không tìm thấy phòng ban');

    const oldValue = instanceToPlain(department);

    const isActivate = department.isDeleted;
    department.isDeleted = !department.isDeleted;
    department.updatedBy = user.id;
    department.updatedAt = new Date();

    const saved = await this.repo.save(department);

    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.code
      : EActionLogEnum.DEACTIVATE.code;

    const actionLogDto: ActionLogCreateDto = {
      functionId: department.id,
      functionType: 'DepartmentEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} phòng ban: ${department.name}`,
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
        code: true,
        name: true,
      },
      order: { name: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }
}
