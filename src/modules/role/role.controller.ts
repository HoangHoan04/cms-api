import { Body, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { PermissionGuard } from '~/common/guards/permission';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  PermissionRoleUpdateDto,
  RoleCreateDto,
  RoleEmployeeCreateDto,
  RoleUpdateDto,
} from './dto';
import { RoleService } from './role.service';

@ApiTags('Admin - Role')
@UseGuards(JwtAuthGuard, PermissionGuard)
@DefController('role')
export class RoleController {
  constructor(private readonly service: RoleService) {}

  @DefPost('create')
  @ApiOperation({ summary: 'Tạo mới' })
  async create(@Body() body: RoleCreateDto, @CurrentUser() user: UserDto) {
    return await this.service.create(user, body);
  }

  @DefPost('create-role-employee')
  @ApiOperation({ summary: 'Thêm nhân viên vào vai trò' })
  async createRoleEmployee(
    @Body() body: RoleEmployeeCreateDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.createRoleEmployee(user, body);
  }

  @DefPost('remove-role-employee')
  @ApiOperation({ summary: 'Xóa nhân viên ra khỏi vai trò' })
  async removeRoleEmployee(
    @Body() body: RoleEmployeeCreateDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.removeRoleEmployee(user, body);
  }

  @DefPost('pagination')
  @ApiOperation({ summary: 'Lấy danh sách với bộ lọc' })
  async pagination(@Body() body: PaginationDto<any>) {
    return await this.service.pagination(body);
  }

  @DefPost('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }

  @DefPost('load-role-node')
  @ApiOperation({ summary: 'Lấy danh sách quyền theo 1 vai trò' })
  async loadRoleTreeNode(@Body() body: { id: string }) {
    return await this.service.loadRoleTreeNode(body.id);
  }

  @DefPost('load-role-employee')
  @ApiOperation({ summary: 'Lấy danh sách quyền theo 1 nhân viên' })
  async loadRoleTreeNodeByEmployee(@Body() body: { id: string }) {
    return await this.service.loadRoleTreeNodeByEmployee(body.id);
  }

  @DefPost('load-employee-by-role')
  @ApiOperation({ summary: 'Lấy danh sách nhân viên theo vai trò' })
  async loadDataEmployeeByRole(@Body() body: { id: string }) {
    return await this.service.loadDataEmployeeByRole(body.id);
  }

  @DefPost('load-employee-not-in-role')
  @ApiOperation({ summary: 'Lấy danh sách nhân viên không trong vai trò' })
  async loadDataEmployeeNotInRole(@Body() body: { id: string }) {
    return await this.service.loadDataEmployeeNotInRole(body.id);
  }

  @DefPost('update')
  @ApiOperation({ summary: 'Cập nhật ' })
  async update(@Body() data: RoleUpdateDto, @CurrentUser() user: UserDto) {
    return await this.service.update(data, user);
  }

  @DefPost('update-permission')
  @ApiOperation({ summary: 'Cập nhật phân quyền' })
  async updatePermission(
    @Body() data: PermissionRoleUpdateDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.updatePermissionRole(user, data);
  }

  @DefPost('toggle-status')
  @ApiOperation({ summary: 'Ngưng hoạt động / hoạt động lại' })
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.toggleStatus(data, user);
  }

  @DefPost('import')
  @ApiOperation({ summary: 'Tạo mới' })
  async import(
    @Body() createTablePriceDto: RoleCreateDto[],
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.importData(user, createTablePriceDto);
  }

  @DefPost('find-by-id')
  @ApiOperation({ summary: 'Lấy thông tin theo ID' })
  async findById(@Body() body: { id: string }) {
    return await this.service.findById({ id: body.id });
  }
}
