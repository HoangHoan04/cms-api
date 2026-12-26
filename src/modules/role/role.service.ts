import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { FindOptionsWhere, ILike, In, Like, Not } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { EActionLogEnum } from '~/common/enums';
import { PERMISSION_ACTION } from '~/common/enums/permission-action.enum';
import { DefTransaction } from '~/core/decorator';
import { coreHelper } from '~/core/helpers';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { RoleEntity } from '~/entities/role.entity';
import { UserRoleEntity } from '~/entities/user-role.entity';
import {
  EmployeeRepository,
  RoleRepository,
  UserRepository,
  UserRoleRepository,
} from '~/repositories';
import { BusinessException } from '~/system/exceptions';
import { ActionLogCreateDto } from '../action-log/action-log.dto';
import { ActionLogService } from '../action-log/action-log.service';
import {
  PermissionRoleUpdateDto,
  RoleCreateDto,
  RoleEmployeeCreateDto,
  RoleUpdateDto,
} from './dto';

export interface TreeNode {
  title: string;
  key: string;
  code?: string;
  children?: TreeNode[];
  expanded?: boolean;
  checked?: boolean;
  selected?: boolean;
  isLeaf?: boolean;
  pathApis?: string[];
  pathWebs?: string[];
  lstCode?: any[];
}

export interface NodePermission {
  isAdd?: boolean;
  isView?: boolean;
  isEdit?: boolean;
  isDeleted?: boolean;
  isExport?: boolean;
  isImport?: boolean;
  isApproved?: boolean;
  pathWebs?: string[];
}

export interface Action {
  name: string;
  code: string;
  value: boolean;
  pathApis?: any[];
}

export interface GroupChild {
  code: string;
  name: string;
  pathWebs: string[];
  [key: string]: Action | string | string[];
}

export interface RoleGroup {
  id: number;
  name: string;
  code: string;
  children: GroupChild[];
}

@Injectable()
export class RoleService {
  constructor(
    private readonly repo: RoleRepository,
    private readonly userRepo: UserRepository,
    private readonly userRoleRepo: UserRoleRepository,
    private readonly employeeRepo: EmployeeRepository,
    private readonly actionLogService: ActionLogService,
  ) {}

  async pagination(data: PaginationDto) {
    const whereCon: FindOptionsWhere<RoleEntity> = {};

    if (data.where.name) whereCon.name = ILike(`%${data.where.name}%`);
    if (data.where.code) whereCon.code = ILike(`%${data.where.code}%`);
    if ([true, false].includes(data.where.isDeleted))
      whereCon.isDeleted = data.where.isDeleted;

    const [list, total] = await this.repo.findAndCount({
      where: whereCon,
      order: { createdAt: 'DESC' },
      skip: data.skip,
      take: data.take,
    });

    const employees = await this.loadEmployeesOfRoles(list.map((r) => r.id));
    return {
      data: list.map((role) =>
        Object.assign(role, { employees: employees.get(role.id) || [] }),
      ),
      total,
    };
  }

  // Tên nhân viên đang có từng vai trò, để danh sách vai trò không phải gọi thêm
  private async loadEmployeesOfRoles(roleIds: string[]) {
    const result = new Map<string, { id: string; fullName: string }[]>();
    if (!roleIds.length) return result;

    const userRoles = await this.userRoleRepo.find({
      where: { roleId: In(roleIds) },
      select: { roleId: true, userId: true },
    });
    if (!userRoles.length) return result;

    const users = await this.userRepo.find({
      where: { id: In(userRoles.map((ur) => ur.userId)), isAdmin: false },
      select: { id: true, employeeId: true },
    });
    const employees = await this.employeeRepo.find({
      where: {
        id: In(users.map((u) => u.employeeId).filter(Boolean)),
        isDeleted: false,
      },
      select: { id: true, fullName: true },
    });

    const employeeById = new Map(employees.map((e) => [e.id, e]));
    const userById = new Map(users.map((u) => [u.id, u]));
    for (const { roleId, userId } of userRoles) {
      const employee = employeeById.get(userById.get(userId)?.employeeId);
      if (!employee) continue;
      result.set(roleId, [
        ...(result.get(roleId) || []),
        { id: employee.id, fullName: employee.fullName },
      ]);
    }
    return result;
  }

  async findById(data: IdDto) {
    const item = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!item) throw new NotFoundException('Không tìm thấy vai trò');
    return { message: 'Thành công', data: item };
  }

  async create(user: UserDto, dto: RoleCreateDto) {
    const checkCodeExist = await this.repo.findOne({
      where: { code: dto.code },
    });
    if (checkCodeExist) throw new ConflictException('Mã vai trò đã tồn tại');

    const role = new RoleEntity();
    role.id = uuidv4();
    role.companyId = dto.companyId;
    role.code = dto.code;
    role.name = dto.name;
    role.description = dto.description;
    role.createdBy = user.id;
    role.createdAt = new Date();

    const saved = await this.repo.save(role);

    const actionLogDto: ActionLogCreateDto = {
      functionId: role.id,
      functionType: 'RoleEntity',
      actionType: EActionLogEnum.CREATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} tạo mới vai trò: ${role.name}`,
      oldValue: null,
      newValue: instanceToPlain(saved),
    };
    await this.actionLogService.create(actionLogDto);

    return { message: 'Tạo vai trò thành công', data: saved };
  }

  async update(dto: RoleUpdateDto, user: UserDto) {
    const role = await this.repo.findOne({
      where: { id: dto.id, isDeleted: false },
    });
    if (!role) throw new NotFoundException('Không tìm thấy vai trò');

    const oldValue = instanceToPlain(role);

    role.updatedBy = user.id;
    role.updatedAt = new Date();
    if (dto.companyId !== undefined) role.companyId = dto.companyId;
    if (dto.code !== undefined) role.code = dto.code;
    if (dto.name !== undefined) role.name = dto.name;
    if (dto.description !== undefined) role.description = dto.description;

    const saved = await this.repo.save(role);

    const actionLogDto: ActionLogCreateDto = {
      functionId: role.id,
      functionType: 'RoleEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} cập nhật vai trò: ${role.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };
    await this.actionLogService.create(actionLogDto);

    return { message: 'Cập nhật thành công', data: saved };
  }

  async toggleStatus(data: IdDto, user: UserDto) {
    const role = await this.repo.findOne({
      where: { id: data.id },
    });
    if (!role) throw new NotFoundException('Không tìm thấy vai trò');

    const oldValue = instanceToPlain(role);
    const isActivate = role.isDeleted;
    role.isDeleted = !role.isDeleted;
    role.updatedBy = user.id;
    role.updatedAt = new Date();

    const saved = await this.repo.save(role);

    const statusText = isActivate
      ? EActionLogEnum.ACTIVATE.name
      : EActionLogEnum.DEACTIVATE.name;

    const actionLogDto: ActionLogCreateDto = {
      functionId: role.id,
      functionType: 'RoleEntity',
      actionType: EActionLogEnum.UPDATE.code,
      createdByCode: user.id,
      createdByName: user.fullName || user.email,
      createdNote: `Nhân viên ${user.fullName} ${statusText} vai trò: ${role.name}`,
      oldValue,
      newValue: instanceToPlain(saved),
    };
    await this.actionLogService.create(actionLogDto);

    return {
      message: `${statusText.charAt(0).toUpperCase() + statusText.slice(1)} vai trò ${role.name} thành công`,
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

  async importData(user: UserDto, data: RoleCreateDto[]) {
    const lstCode = data.map((item) => item.code);
    const lstCodeTaken = await this.repo.find({
      where: { code: In(lstCode), isDeleted: false },
      select: { code: true },
    });

    if (lstCodeTaken.length)
      throw new BusinessException(
        `Mã [${lstCodeTaken.map((item) => item.code)?.join(',')}] đã tồn tại`,
      );

    const lstNewRole = data.map((item) =>
      this.repo.create({ ...item, createdBy: user.id }),
    );
    await this.repo.insert(lstNewRole);

    return { message: 'Import thành công' };
  }

  async find(data: any) {
    const whereCon: FindOptionsWhere<RoleEntity> = { isDeleted: false };
    if (data.name) whereCon.name = Like(`%${data.name}%`);
    if (data.code) whereCon.code = Like(`%${data.code}%`);
    if (data.lstId?.length > 0) whereCon.id = In(data.lstId);
    if (data.lstCode?.length > 0) whereCon.code = In(data.lstCode);
    return await this.repo.find({ where: whereCon });
  }

  @DefTransaction()
  async createRoleEmployee(user: UserDto, data: RoleEmployeeCreateDto) {
    const foundRole = await this.repo.findOne({ where: { id: data.roleId } });
    if (!foundRole) throw new BusinessException('Không tìm thấy vai trò');

    const lstUser = await this.userRepo.find({
      where: { employeeId: In(data.lstEmployeeId) },
    });
    const lstUserId = lstUser.map((user) => user.id);

    const lstUserRoleTaken = await this.userRoleRepo.find({
      where: { roleId: foundRole.id, userId: In(lstUserId) },
      select: { id: true, userId: true },
    });
    const setUserRoleTaken = new Set(
      lstUserRoleTaken.map((userRole) => userRole.userId),
    );

    const lstNewUserRole = [];
    for (let item of lstUser) {
      if (setUserRoleTaken.has(item.id)) continue;

      const newUserRole = new UserRoleEntity();
      newUserRole.roleId = foundRole.id;
      newUserRole.userId = item.id;
      newUserRole.assignedDate = new Date();
      newUserRole.createdBy = user.id;
      lstNewUserRole.push(newUserRole);
    }
    await this.userRoleRepo.insert(lstNewUserRole);
    return { message: 'Thêm nhân viên thành công', data: { id: foundRole.id } };
  }

  @DefTransaction()
  async removeRoleEmployee(user: UserDto, data: RoleEmployeeCreateDto) {
    const foundRole = await this.repo.findOne({ where: { id: data.roleId } });
    if (!foundRole) throw new BusinessException('Không tìm thấy vai trò');

    const lstUser = await this.userRepo.find({
      where: { employeeId: In(data.lstEmployeeId) },
    });
    const lstUserId = lstUser.map((user) => user.id);

    await this.userRoleRepo.delete({
      roleId: foundRole.id,
      userId: In(lstUserId),
    });
    return { message: 'Xóa nhân viên thành công', data: { id: foundRole.id } };
  }

  async loadDataEmployeeByRole(id: string) {
    if (!id) return [];
    const lstUserRole = await this.userRoleRepo.find({ where: { roleId: id } });
    if (!lstUserRole.length) return [];

    const lstUserId = lstUserRole.map((userRole) => userRole.userId);
    const lstUser = await this.userRepo.find({
      where: { id: In(lstUserId), isAdmin: false },
      select: { employeeId: true },
    });
    return await this.employeeRepo.find({
      where: {
        id: In(lstUser.map((user) => user.employeeId)),
        isDeleted: false,
      },
    });
  }

  async loadDataEmployeeNotInRole(id: string) {
    if (!id) return [];
    const lstUserRole = await this.userRoleRepo.find({ where: { roleId: id } });

    const lstUserId = lstUserRole.map((userRole) => userRole.userId);
    const lstUser = await this.userRepo.find({
      where: { id: In(lstUserId), isAdmin: false },
      select: { employeeId: true },
    });
    return await this.employeeRepo.find({
      where: {
        id: Not(In(lstUser.map((user) => user.employeeId))),
        isDeleted: false,
      },
      select: { id: true, code: true, fullName: true },
    });
  }

  async updatePermissionRole(user: UserDto, data: PermissionRoleUpdateDto) {
    const foundRole = await this.repo.findOne({
      where: { id: data.roleId, isDeleted: false },
    });
    if (!foundRole) throw new BusinessException('Không tìm thấy vai trò');

    const roleStringify = data.lstChecked?.length
      ? [...new Set(data.lstChecked)].join(',')
      : '';

    await this.repo.update(foundRole.id, {
      roleStringify,
      updatedBy: user.id,
    });
    return { message: 'Cập nhật phân quyền thành công' };
  }

  async loadRoleTreeNode(id: string) {
    if (!id) return {};
    const foundRole = await this.repo.findOne({
      where: { id, isDeleted: false },
    });
    if (!foundRole) throw new BusinessException('Không tìm thấy vai trò');

    const result = coreHelper.convertToTreeNodes();
    return {
      ...result,
      lstChecked: foundRole.roleStringify
        ? foundRole.roleStringify.split(',')
        : [],
    };
  }

  async loadRoleTreeNodeByEmployee(id: string) {
    if (!id) return {};
    const foundEmp = await this.employeeRepo.findOne({
      where: { id, isDeleted: false },
    });
    if (!foundEmp) throw new BusinessException('Không tìm thấy nhân viên');

    const foundUser = await this.userRepo.findOne({
      where: { employeeId: foundEmp.id, isDeleted: false },
    });
    if (!foundUser) throw new BusinessException('Không tìm thấy người dùng');

    const lstUserRole: any[] = await this.userRoleRepo.find({
      where: { userId: foundUser.id, role: { isDeleted: false } },
      relations: { role: true },
    });
    const lstChecked = [];
    const lstRoleId = [];
    for (let item of lstUserRole) {
      const lstRoleChecked = item.role.roleStringify
        ? item.role.roleStringify.split(',')
        : [];
      lstChecked.push(...lstRoleChecked);
      lstRoleId.push(item.roleId);
    }

    const treeNode = coreHelper.convertToTreeNodes()?.treeNode;
    return {
      treeNode,
      lstChecked: [...new Set(lstChecked)],
      lstRoleId,
    };
  }

  async loadRoleFlattenByUser(id: string) {
    if (!id) return [];

    const foundUser = await this.userRepo.findOne({
      where: { id, isDeleted: false },
    });
    if (!foundUser) throw new BusinessException('Không tìm thấy người dùng');

    if (foundUser.isAdmin) {
      const treeNode = coreHelper.convertToTreeNodes()?.treeNode;
      let lstEnumFinalRole = [];
      lstEnumFinalRole = coreHelper.getListRole(treeNode, lstEnumFinalRole);
      lstEnumFinalRole = lstEnumFinalRole.map((item) => {
        const per: any = {
          pathWebs: item.pathWebs,
          pathApis: item.pathApis,
          key: item.key,
        };
        const keyCode = PERMISSION_ACTION[item.code] || `is${item.code}`;
        per[`${keyCode}`] = true;
        per.checked = true;
        per.code = keyCode;
        return per;
      });
      return lstEnumFinalRole;
    }

    const lstUserRole: any[] = await this.userRoleRepo.find({
      where: { userId: foundUser.id },
      relations: { role: true },
    });
    const lstChecked = [];
    for (let item of lstUserRole) {
      const lstRoleChecked = item.role.roleStringify
        ? item.role.roleStringify.split(',')
        : [];
      lstChecked.push(...lstRoleChecked);
    }
    const setChecked = new Set(lstChecked);

    const treeNode = coreHelper.convertToTreeNodes()?.treeNode;
    let lstEnumFinalRole = [];
    lstEnumFinalRole = coreHelper.getListRole(treeNode, lstEnumFinalRole);
    lstEnumFinalRole = lstEnumFinalRole.map((item) => {
      const per: any = {
        pathWebs: item.pathWebs,
        pathApis: item.pathApis,
        key: item.key,
      };

      const checked = this.checkHasKey(setChecked, item.key);
      const keyCode = PERMISSION_ACTION[item.code] || `is${item.code}`;

      per[`${keyCode}`] = checked;
      per.checked = checked;
      per.code = keyCode;
      return per;
    });
    return lstEnumFinalRole;
  }

  private checkHasKey(setChecked: Set<string>, key: string) {
    const lstKey = key.split('_');
    if (lstKey.length === 1) return setChecked.has(key);

    let finalKey = '';
    for (let keyChild of lstKey) {
      if (!finalKey) {
        finalKey = keyChild;
      } else {
        finalKey += '_' + keyChild;
      }
      if (setChecked.has(finalKey)) {
        return true;
      }
    }

    return setChecked.has(key);
  }

  async findByCodes(codes: string[]): Promise<RoleEntity[]> {
    return await this.repo.find({
      where: {
        code: In(codes),
        isDeleted: false,
      },
    });
  }

  async checkUserPermission(
    userId: string,
    permissionCode: string,
  ): Promise<boolean> {
    const lstPermission = await this.loadRoleFlattenByUser(userId);
    return lstPermission.some(
      (perm) => perm.code === permissionCode && perm.checked,
    );
  }
}
