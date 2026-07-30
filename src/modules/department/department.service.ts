import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as XLSX from 'xlsx';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DepartmentEntity } from '~/entities';
import { DepartmentRepository, CompanyRepository, BranchRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto';

@Injectable()
export class DepartmentService {
  constructor(
    private readonly repo: DepartmentRepository,
    private readonly actionLogService: ActionLogService,
    private readonly companyRepo: CompanyRepository,
    private readonly branchRepo: BranchRepository,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<DepartmentEntity> = {};

    if (data.where.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.code) whereCon.code = ILike(`%${data.where.code}%`);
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
      ? EActionLogEnum.ACTIVATE.name
      : EActionLogEnum.DEACTIVATE.name;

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
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} phòng ban ${department.name} thành công`,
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

  async importExcel(user: UserDto, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Không tìm thấy file upload');

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer', cellDates: true });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<any>(worksheet, { defval: '' });

      let successCount = 0;
      let errorCount = 0;

      for (const row of rawRows) {
        const code = String(row['Mã phòng ban'] || '').trim();
        const name = String(row['Tên phòng ban'] || '').trim();
        const companyCode = String(row['Mã công ty'] || '').trim();
        const branchCode = String(row['Mã chi nhánh'] || '').trim();
        const parentDepartmentCode = String(row['Mã phòng ban cha'] || '').trim();
        const description = String(row['Mô tả'] || '').trim();

        if (!code || !name || !companyCode || !branchCode) {
          errorCount++;
          continue;
        }

        try {
          // Check existing department
          const existing = await this.repo.findOne({ where: { code, isDeleted: false } });
          if (existing) {
            errorCount++;
            continue;
          }

          // Find company by code
          const company = await this.companyRepo.findOne({
            where: { code: companyCode, isDeleted: false },
          });
          if (!company) {
            console.error(`Không tìm thấy công ty có mã: ${companyCode}`);
            errorCount++;
            continue;
          }

          // Find branch by code
          const branch = await this.branchRepo.findOne({
            where: { code: branchCode, isDeleted: false },
          });
          if (!branch) {
            console.error(`Không tìm thấy chi nhánh có mã: ${branchCode}`);
            errorCount++;
            continue;
          }

          // Find parent department by code
          let parentDepartmentId: string | undefined = undefined;
          if (parentDepartmentCode) {
            const parentDept = await this.repo.findOne({
              where: { code: parentDepartmentCode, isDeleted: false },
            });
            if (parentDept) {
              parentDepartmentId = parentDept.id;
            }
          }

          await this.create(user, {
            code,
            name,
            companyId: company.id,
            branchId: branch.id,
            parentDepartmentId,
            description,
          });
          successCount++;
        } catch (err) {
          console.error('Lỗi import phòng ban dòng Excel:', row, err);
          errorCount++;
        }
      }

      return {
        message: `Nhập Excel hoàn tất. Thành công: ${successCount}, Thất bại: ${errorCount}`,
        data: { successCount, errorCount },
      };
    } catch (error: any) {
      throw new BadRequestException(error?.message || 'Lỗi xử lý file Excel');
    }
  }
}
