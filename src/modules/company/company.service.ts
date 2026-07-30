import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import * as XLSX from 'xlsx';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { CompanyEntity } from '~/entities';
import { CompanyRepository } from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import { CreateCompanyDto, UpdateCompanyDto } from './dto';

@Injectable()
export class CompanyService {
  constructor(
    private readonly repo: CompanyRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<CompanyEntity> = {};

    if (data.where.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.code) whereCon.code = ILike(`%${data.where.code}%`);
    if (data.where.phone) whereCon.phone = ILike(`%${data.where.phone}%`);
    if (data.where.address) whereCon.address = ILike(`%${data.where.address}%`);
    if (data.where.email) whereCon.email = ILike(`%${data.where.email}%`);
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      relations: {
        branches: true,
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
        branches: true,
        departments: true,
        employees: true,
      },
    });
    if (!item) throw new NotFoundException('Không tìm thấy công ty');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: CreateCompanyDto) {
    const company = new CompanyEntity();
    company.id = uuidv4();
    company.code = dto.code;
    company.name = dto.name;
    company.address = dto.address;
    company.email = dto.email;
    company.phone = dto.phone;
    company.createdBy = user.id;
    company.createdAt = new Date();

    const saved = await this.repo.save(company);

    const actionLogDto: ActionLogCreateDto = {
      functionId: company.id,
      functionType: 'CompanyEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới company: ${company.name} `,
      oldValue: null,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return {
      message: 'Tạo công ty thành công',
      data: saved,
    };
  }

  async update(dto: UpdateCompanyDto, user: UserDto) {
    const company = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!company) throw new NotFoundException('Không tìm thấy công ty');

    const oldValue = instanceToPlain(company);

    company.updatedBy = user.id;
    company.updatedAt = new Date();
    if (dto.name !== undefined) company.name = dto.name;
    if (dto.code !== undefined) company.code = dto.code;
    if (dto.address !== undefined) company.address = dto.address;
    if (dto.email !== undefined) company.email = dto.email;
    if (dto.phone !== undefined) company.phone = dto.phone;

    const saved = await this.repo.save(company);

    const actionLogDto: ActionLogCreateDto = {
      functionId: company.id,
      functionType: 'CompanyEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật công ty: ${company.name} `,
      oldValue: oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const company = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!company) throw new NotFoundException('Không tìm thấy công ty');

    const oldValue = instanceToPlain(company);

    const isActivate = company.isDeleted;
    company.isDeleted = !company.isDeleted;
    company.updatedBy = user.id;
    company.updatedAt = new Date();

    const saved = await this.repo.save(company);

    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.name
      : EActionLogEnum.DEACTIVATE.name;

    const actionLogDto: ActionLogCreateDto = {
      functionId: company.id,
      functionType: 'CompanyEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} công ty: ${company.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);

    return {
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} công ty ${company.name} thành công`,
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
        const code = String(row['Mã công ty'] || '').trim();
        const name = String(row['Tên công ty'] || '').trim();
        const address = String(row['Địa chỉ'] || '').trim();
        const phone = String(row['Số điện thoại'] || '').trim();
        const email = String(row['Email'] || '').trim();

        if (!code || !name) {
          errorCount++;
          continue;
        }

        try {
          const existing = await this.repo.findOne({ where: { code, isDeleted: false } });
          if (existing) {
            errorCount++;
            continue;
          }

          await this.create(user, { code, name, address, phone, email });
          successCount++;
        } catch (err) {
          console.error('Lỗi import công ty dòng Excel:', row, err);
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
