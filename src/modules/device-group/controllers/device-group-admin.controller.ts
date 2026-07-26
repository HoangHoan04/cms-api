import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DeviceGroupService } from '../device-group.service';
import {
  CreateDeviceGroupDto,
  FilterDeviceGroupDto,
  UpdateDeviceGroupDto,
} from '../dto';

@ApiTags('Admin - Device Group')
@DefController('device-group')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class DeviceGroupAdminController {
  constructor(private readonly service: DeviceGroupService) {}

  @ApiOperation({ summary: 'Tạo mới nhóm thiết bị' })
  @DefPost('create')
  async create(
    @Body() data: CreateDeviceGroupDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Lấy danh sách nhóm thiết bị với bộ lọc' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterDeviceGroupDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Cập nhật nhóm thiết bị' })
  @DefPost('update')
  async update(
    @Body() data: UpdateDeviceGroupDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(data, user);
  }

  @ApiOperation({ summary: 'Chi tiết nhóm thiết bị' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({
    summary: 'Đảo trạng thái active/deactive của nhóm thiết bị',
  })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Lấy danh sách nhóm thiết bị để chọn' })
  @DefPost('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }
}
