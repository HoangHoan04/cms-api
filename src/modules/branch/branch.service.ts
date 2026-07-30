import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as XLSX from 'xlsx';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { BranchEntity } from '~/entities';
import { BranchRepository, CompanyRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import { CreateBranchDto, UpdateBranchDto } from './dto';

@Injectable()
export class BranchService {
  constructor(
    private readonly repo: BranchRepository,
    private readonly actionLogService: ActionLogService,
    private readonly companyRepo: CompanyRepository,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<BranchEntity> = {};

    if (data.where.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.code) whereCon.code = ILike(`%${data.where.code}%`);
    if (data.where.phone) whereCon.phone = ILike(`%${data.where.phone}%`);
    if (data.where.address) whereCon.address = ILike(`%${data.where.address}%`);
    if (data.where.timezone)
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
      ? EActionLogEnum.ACTIVATE.name
      : EActionLogEnum.DEACTIVATE.name;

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
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} chi nhánh ${branch.name} thành công`,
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
        const code = String(row['Mã chi nhánh'] || '').trim();
        const name = String(row['Tên chi nhánh'] || '').trim();
        const companyCode = String(row['Mã công ty'] || '').trim();
        const address = String(row['Địa chỉ'] || '').trim();
        const phone = String(row['Số điện thoại'] || '').trim();
        const email = String(row['Email'] || '').trim();
        const timezone = String(row['Múi giờ'] || '').trim() || 'Asia/Ho_Chi_Minh';

        if (!code || !name || !companyCode) {
          errorCount++;
          continue;
        }

        try {
          // Check existing branch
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

          await this.create(user, {
            code,
            name,
            companyId: company.id,
            address,
            phone,
            timezone,
          });
          successCount++;
        } catch (err) {
          console.error('Lỗi import chi nhánh dòng Excel:', row, err);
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
