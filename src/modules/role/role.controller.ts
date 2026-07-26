import { Body, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { PermissionGuard } from '~/common/guards/permission';
import
  {
    CurrentUser,
    DefController,
    DefGet,
    DefPatch,
    DefPost,
    DefPut,
  } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { RoleEntity } from '~/entities';
import
  {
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
  constructor(
    private readonly service: RoleService,
  ) {}

  @DefPost()
  @ApiOperation({ summary: 'Tạo mới' })
  @ApiResponse({ status: 201, description: 'Tạo thành công', type: RoleEntity })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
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
  @ApiResponse({ status: 200, description: 'Lấy danh sách thành công' })
  async pagination(@Body() body: PaginationDto<any>) {
    return await this.service.pagination(body);
  }

  @DefGet('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }

  @DefGet('load-role-node/:id')
  @ApiOperation({ summary: 'Lấy danh sách quyền theo 1 vai trò' })
  async loadRoleTreeNode(@Param('id') id: string) {
    return await this.service.loadRoleTreeNode(id);
  }

  @DefGet('load-role-employee/:id')
  @ApiOperation({ summary: 'Lấy danh sách quyền theo 1 nhân viên' })
  async loadRoleTreeNodeByEmployee(@Param('id') id: string) {
    return await this.service.loadRoleTreeNodeByEmployee(id);
  }

  @DefGet('load-employee-by-role/:id')
  @ApiOperation({ summary: 'Lấy danh sách nhân viên theo vai trò' })
  async loadDataEmployeeByRole(@Param('id') id: string) {
    return await this.service.loadDataEmployeeByRole(id);
  }

  @DefGet('load-employee-not-in-role/:id')
  @ApiOperation({ summary: 'Lấy danh sách nhân viên không trong vai trò' })
  async loadDataEmployeeNotInRole(@Param('id') id: string) {
    return await this.service.loadDataEmployeeNotInRole(id);
  }

  @DefPatch()
  @ApiOperation({ summary: 'Cập nhật ' })
  @ApiResponse({
    status: 200,
    description: 'Cập nhật thành công',
    type: RoleEntity,
  })
  @ApiResponse({ status: 404, description: 'Không tìm' })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  async update(@Body() data: RoleUpdateDto, @CurrentUser() user: UserDto) {
    return await this.service.update(data, user);
  }

  @DefPatch('update-permission')
  @ApiOperation({ summary: 'Cập nhật phân quyền' })
  @ApiResponse({ status: 200, description: 'Cập nhật thành công' })
  async updatePermission(
    @Body() data: PermissionRoleUpdateDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.updatePermissionRole(user, data);
  }

  @DefPut('active')
  @ApiOperation({ summary: 'Ngưng hoạt động / hoạt động lại' })
  @ApiResponse({
    status: 200,
    description: 'Ngưng hoạt động thành công/ hoạt động lại',
  })
  @ApiResponse({ status: 404, description: 'Không tìm thấy' })
  async active(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.toggleStatus(data, user);
  }

  @DefPost('import')
  @ApiOperation({ summary: 'Tạo mới' })
  @ApiResponse({ status: 201, description: 'Tạo thành công', type: RoleEntity })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  async import(
    @Body() createTablePriceDto: RoleCreateDto[],
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.importData(user, createTablePriceDto);
  }

  @DefGet(':id')
  @ApiOperation({ summary: 'Lấy thông tin theo ID' })
  @ApiResponse({
    status: 200,
    description: 'Lấy thông tin thành công',
    type: RoleEntity,
  })
  @ApiResponse({ status: 404, description: 'Không tìm thấy' })
  async findById(@Param('id') id: string) {
    return await this.service.findById({ id });
  }
}
