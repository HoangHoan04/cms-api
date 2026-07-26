import { Injectable, NotFoundException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { BranchEntity } from '~/entities';
import { BranchRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import { CreateBranchDto, UpdateBranchDto } from './dto';

@Injectable()
export class BranchService {
  constructor(
    private readonly repo: BranchRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<BranchEntity> = {};

    if (data.where.name !== undefined)
      whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.code !== undefined)
      whereCon.code = ILike(`%${data.where.code}%`);
    if (data.where.phone !== undefined)
      whereCon.phone = ILike(`%${data.where.phone}%`);
    if (data.where.address !== undefined)
      whereCon.address = ILike(`%${data.where.address}%`);
    if (data.where.timezone !== undefined)
      whereCon.timezone = ILike(`%${data.where.timezone}%`);
    if (data.where.companyId !== undefined)
      whereCon.companyId = data.where.companyId;
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: {
        departments: true,
        employees: true,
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
        departments: true,
        employees: true,
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy chi nhánh');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateBranchDto) {
    const branch = new BranchEntity();
    branch.id = uuidv4();
    branch.code = dto.code;
    branch.name = dto.name;
    branch.address = dto.address;
    branch.phone = dto.phone;
    branch.timezone = dto.timezone;
    branch.companyId = dto.companyId;
    branch.createdBy = user.id;
    branch.createdAt = new Date();

    const saved = await this.repo.save(branch);

    const actionLogDto: ActionLogCreateDto = {
      functionId: branch.id,
      functionType: 'BranchEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới chi nhánh: ${branch.name} `,
      oldValue: null,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return {
      message: 'Tạo chi nhánh thành công',
      data: saved,
    };
  }

  async update(dto: UpdateBranchDto, user: UserDto) {
    const branch = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!branch) throw new NotFoundException('Không tìm thấy chi nhánh');

    const oldValue = instanceToPlain(branch);

    branch.updatedBy = user.id;
    branch.updatedAt = new Date();
    if (dto.name !== undefined) branch.name = dto.name;
    if (dto.code !== undefined) branch.code = dto.code;
    if (dto.address !== undefined) branch.address = dto.address;
    if (dto.phone !== undefined) branch.phone = dto.phone;
    if (dto.timezone !== undefined) branch.timezone = dto.timezone;
    if (dto.companyId !== undefined) branch.companyId = dto.companyId;

    const saved = await this.repo.save(branch);

    const actionLogDto: ActionLogCreateDto = {
      functionId: branch.id,
      functionType: 'BranchEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật chi nhánh: ${branch.name} `,
      oldValue: oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const branch = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!branch) throw new NotFoundException('Không tìm thấy chi nhánh');

    const oldValue = instanceToPlain(branch);

    const isActivate = branch.isDeleted;
    branch.isDeleted = !branch.isDeleted;
    branch.updatedBy = user.id;
    branch.updatedAt = new Date();

    const saved = await this.repo.save(branch);

    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.code
      : EActionLogEnum.DEACTIVATE.code;

    const actionLogDto: ActionLogCreateDto = {
      functionId: branch.id,
      functionType: 'BranchEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} chi nhánh: ${branch.name}`,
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
