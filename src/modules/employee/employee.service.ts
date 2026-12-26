import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { instanceToPlain } from 'class-transformer';
import { randomBytes } from 'crypto';
import { FindOptionsWhere, ILike } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as XLSX from 'xlsx';
import { EActionLogEnum, EUserStatusEnum } from '~/common/enums';
import { DefTransaction } from '~/core/decorator/transaction.decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { EmployeeEntity, UserEntity } from '~/entities';
import {
  BranchRepository,
  CompanyRepository,
  DepartmentRepository,
  EmployeeRepository,
  UserRepository,
} from '~/repositories';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly repo: EmployeeRepository,
    private readonly userRepo: UserRepository,
    private readonly actionLogService: ActionLogService,
    private readonly companyRepo: CompanyRepository,
    private readonly branchRepo: BranchRepository,
    private readonly departmentRepo: DepartmentRepository,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<EmployeeEntity> = {};

    if (data.where.fullName)
      whereCon.fullName = ILike(`%${data.where.fullName}%`);
    if (data.where.code) whereCon.code = ILike(`%${data.where.code}%`);
    if (data.where.companyId !== undefined)
      whereCon.companyId = data.where.companyId;
    if (data.where.branchId !== undefined)
      whereCon.branchId = data.where.branchId;
    if (data.where.departmentId !== undefined)
      whereCon.departmentId = data.where.departmentId;
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      skip: data.skip,
      take: data.take,
      order: { createdAt: 'DESC' },
    });

    return { data: list, total };
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!item) throw new NotFoundException('Không tìm thấy nhân viên');
    return { message: 'Thành công', data: item };
  }

  @DefTransaction()
  async create(user: UserDto, dto: CreateEmployeeDto) {
    const existingUser = await this.userRepo.findOne({
      where: { username: dto.code, isDeleted: false },
    });
    if (existingUser) {
      throw new ConflictException(
        `Tài khoản với mã đăng nhập ${dto.code} đã tồn tại`,
      );
    }

    const employee = new EmployeeEntity();
    employee.id = uuidv4();
    employee.code = dto.code;
    employee.fullName = dto.fullName;
    employee.email = dto.email;
    employee.phone = dto.phone;
    employee.position = dto.position;
    employee.gender = dto.gender;
    employee.dateOfBirth = dto.dateOfBirth;
    employee.hireDate = dto.hireDate;
    employee.terminationDate = dto.terminationDate;
    employee.avatarUrl = dto.avatarUrl;
    employee.companyId = dto.companyId;
    employee.branchId = dto.branchId;
    employee.departmentId = dto.departmentId;
    employee.createdBy = user.id;
    employee.createdAt = new Date();

    const savedEmployee = await this.repo.save(employee);

    const initialPassword = randomBytes(9).toString('base64url');
    const userEntity = new UserEntity();
    userEntity.id = uuidv4();
    userEntity.companyId = dto.companyId;
    userEntity.branchId = dto.branchId;
    userEntity.username = dto.code;
    userEntity.password = await bcrypt.hash(initialPassword, 10);
    userEntity.fullName = dto.fullName;
    userEntity.email = dto.email;
    userEntity.phone = dto.phone;
    userEntity.status = EUserStatusEnum.ACTIVE.code;
    userEntity.isAdmin = false;
    userEntity.employeeId = savedEmployee.id;
    userEntity.createdBy = user.id;
    userEntity.createdAt = new Date();

    const savedUser = await this.userRepo.save(userEntity);

    const actionLogDto: ActionLogCreateDto = {
      functionId: employee.id,
      functionType: 'EmployeeEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới nhân viên: ${employee.fullName} `,
      oldValue: null,
      newValue: instanceToPlain(savedEmployee),
    };

    await this.actionLogService.create(actionLogDto);

    const userLogDto: ActionLogCreateDto = {
      functionId: savedUser.id,
      functionType: 'UserEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Hệ thống tạo tài khoản: ${savedUser.username} đi kèm nhân viên ${savedEmployee.fullName}`,
      oldValue: null,
      newValue: instanceToPlain(savedUser),
    };
    await this.actionLogService.create(userLogDto);

    return {
      message: 'Tạo nhân viên thành công',
      data: savedEmployee,
      // Chỉ trả về một lần, trong cơ sở dữ liệu chỉ lưu bản băm
      account: { username: savedUser.username, password: initialPassword },
    };
  }

  async update(dto: UpdateEmployeeDto, user: UserDto) {
    const employee = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!employee) throw new NotFoundException('Không tìm thấy nhân viên');

    const oldValue = instanceToPlain(employee);

    employee.updatedBy = user.id;
    employee.updatedAt = new Date();
    if (dto.fullName !== undefined) employee.fullName = dto.fullName;
    if (dto.code !== undefined) employee.code = dto.code;
    if (dto.email !== undefined) employee.email = dto.email;
    if (dto.phone !== undefined) employee.phone = dto.phone;
    if (dto.position !== undefined) employee.position = dto.position;
    if (dto.gender !== undefined) employee.gender = dto.gender;
    if (dto.dateOfBirth !== undefined) employee.dateOfBirth = dto.dateOfBirth;
    if (dto.hireDate !== undefined) employee.hireDate = dto.hireDate;
    if (dto.terminationDate !== undefined)
      employee.terminationDate = dto.terminationDate;
    if (dto.avatarUrl !== undefined) employee.avatarUrl = dto.avatarUrl;
    if (dto.companyId !== undefined) employee.companyId = dto.companyId;
    if (dto.branchId !== undefined) employee.branchId = dto.branchId;
    if (dto.departmentId !== undefined)
      employee.departmentId = dto.departmentId;

    const saved = await this.repo.save(employee);

    const actionLogDto: ActionLogCreateDto = {
      functionId: employee.id,
      functionType: 'EmployeeEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật nhân viên: ${employee.fullName} `,
      oldValue: oldValue,
      newValue: instanceToPlain(saved),
    };

    await this.actionLogService.create(actionLogDto);
    return { message: 'Cập nhật thành công', data: saved };
  }

  @DefTransaction()
  async toggleStatus(data: IdDto, user: UserDto) {
    const employee = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!employee) throw new NotFoundException('Không tìm thấy nhân viên');

    const oldEmpValue = instanceToPlain(employee);

    const nextIsDeleted = !employee.isDeleted;
    employee.isDeleted = nextIsDeleted;
    employee.updatedBy = user.id;
    employee.updatedAt = new Date();

    const savedEmployee = await this.repo.save(employee);
    const statusText = nextIsDeleted
      ? EActionLogEnum.DEACTIVATE.name
      : EActionLogEnum.ACTIVATE.name;

    const associatedUser = await this.userRepo.findOne({
      where: { employeeId: employee.id },
    });

    if (associatedUser) {
      const oldUserValue = instanceToPlain(associatedUser);

      associatedUser.isDeleted = nextIsDeleted;
      associatedUser.status = nextIsDeleted ? 'INACTIVE' : 'ACTIVE';
      associatedUser.updatedBy = user.id;
      associatedUser.updatedAt = new Date();

      const savedUser = await this.userRepo.save(associatedUser);

      const userLogDto: ActionLogCreateDto = {
        functionId: associatedUser.id,
        functionType: 'UserEntity',
        actionType: EActionLogEnum.UPDATE.code,
        createdByCode: user.id,
        createdByName: user.fullName || user.email,
        createdNote: `Hệ thống tự động đồng bộ ${statusText} tài khoản: ${associatedUser.username}`,
        oldValue: oldUserValue,
        newValue: instanceToPlain(savedUser),
      };
      await this.actionLogService.create(userLogDto);
    }

    const empLogDto: ActionLogCreateDto = {
      functionId: employee.id,
      functionType: 'EmployeeEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} đã ${statusText} nhân viên: ${employee.fullName}`,
      oldValue: oldEmpValue,
      newValue: instanceToPlain(savedEmployee),
    };
    await this.actionLogService.create(empLogDto);

    return {
      message: `${statusText.charAt(0) + statusText.slice(1).toLowerCase()} thành công`,
      data: savedEmployee,
    };
  }
  async selectBox() {
    const list = await this.repo.find({
      where: { isDeleted: false },
      select: {
        id: true,
        code: true,
        fullName: true,
      },
      order: { fullName: 'ASC' },
    });
    return { message: 'Thành công', data: list };
  }

  async importExcel(user: UserDto, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Không tìm thấy file upload');

    try {
      const workbook = XLSX.read(file.buffer, {
        type: 'buffer',
        cellDates: true,
      });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<any>(worksheet, { defval: '' });

      let successCount = 0;
      let errorCount = 0;
      const accounts: { username: string; password: string }[] = [];

      for (const row of rawRows) {
        const code = String(row['Mã nhân viên'] || '').trim();
        const fullName = String(row['Họ tên'] || '').trim();
        const email = String(row['Email'] || '').trim();
        const phone = String(row['Số điện thoại'] || '').trim();
        const position = String(row['Chức vụ'] || '').trim();

        let gender: string | undefined = undefined;
        const gExcel = String(row['Giới tính'] || '')
          .trim()
          .toLowerCase();
        if (gExcel === 'nam') gender = 'MALE';
        else if (gExcel === 'nữ') gender = 'FEMALE';
        else if (gExcel) gender = 'OTHER';

        let dateOfBirth: Date | undefined = undefined;
        if (row['Ngày sinh']) {
          dateOfBirth =
            row['Ngày sinh'] instanceof Date
              ? row['Ngày sinh']
              : new Date(row['Ngày sinh']);
        }
        let hireDate: Date | undefined = undefined;
        if (row['Ngày vào làm']) {
          hireDate =
            row['Ngày vào làm'] instanceof Date
              ? row['Ngày vào làm']
              : new Date(row['Ngày vào làm']);
        }

        const companyCode = String(row['Mã công ty'] || '').trim();
        const branchCode = String(row['Mã chi nhánh'] || '').trim();
        const departmentCode = String(row['Mã phòng ban'] || '').trim();

        if (!code || !fullName || !companyCode) {
          errorCount++;
          continue;
        }

        try {
          const existing = await this.repo.findOne({
            where: { code, isDeleted: false },
          });
          if (existing) {
            errorCount++;
            continue;
          }

          const company = await this.companyRepo.findOne({
            where: { code: companyCode, isDeleted: false },
          });
          if (!company) {
            console.error(`Không tìm thấy công ty có mã: ${companyCode}`);
            errorCount++;
            continue;
          }

          let branchId: string | undefined = undefined;
          if (branchCode) {
            const branch = await this.branchRepo.findOne({
              where: { code: branchCode, isDeleted: false },
            });
            if (branch) {
              branchId = branch.id;
            }
          }

          let departmentId: string | undefined = undefined;
          if (departmentCode) {
            const dept = await this.departmentRepo.findOne({
              where: { code: departmentCode, isDeleted: false },
            });
            if (dept) {
              departmentId = dept.id;
            }
          }

          const { account } = await this.create(user, {
            code,
            fullName,
            email,
            phone,
            position,
            gender,
            dateOfBirth,
            hireDate,
            companyId: company.id,
            branchId,
            departmentId,
          });
          accounts.push(account);
          successCount++;
        } catch (err) {
          console.error('Lỗi import nhân viên dòng Excel:', row, err);
          errorCount++;
        }
      }

      return {
        message: `Nhập Excel hoàn tất. Thành công: ${successCount}, Thất bại: ${errorCount}`,
        data: { successCount, errorCount, accounts },
      };
    } catch (error: any) {
      throw new BadRequestException(error?.message || 'Lỗi xử lý file Excel');
    }
  }
}
