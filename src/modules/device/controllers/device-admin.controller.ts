import { Body, Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DeviceService } from '../device.service';
import {
  CreateDeviceDto,
  FilterDeviceDto,
  UpdateDeviceDto,
} from '../dto';

@ApiTags('Admin - Device')
@Controller('device')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class DeviceAdminController {
  constructor(private readonly service: DeviceService) {}

  @ApiOperation({ summary: 'Tạo mới thiết bị' })
  @DefPost('create')
  async create(@Body() data: CreateDeviceDto, @CurrentUser() user: UserDto) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Lấy danh sách thiết bị với bộ lọc' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterDeviceDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Cập nhật thiết bị' })
  @DefPost('update')
  async update(@Body() data: UpdateDeviceDto, @CurrentUser() user: UserDto) {
    return await this.service.update(data, user);
  }

  @ApiOperation({ summary: 'Chi tiết thiết bị' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Đảo trạng thái active/deactive của thiết bị' })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Lấy danh sách thiết bị để chọn' })
  @DefPost('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }
}
