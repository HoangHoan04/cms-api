import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  CreateEmergencyBroadcastDto,
  FilterEmergencyBroadcastDto,
  UpdateEmergencyBroadcastDto,
} from './dto';
import { EmergencyBroadcastService } from './emergency-broadcast.service';

@ApiTags('Admin - Emergency Broadcast')
@DefController('emergency-broadcast')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class EmergencyBroadcastController {
  constructor(private readonly service: EmergencyBroadcastService) { }

  @ApiOperation({ summary: 'Tạo mới phát khẩn cấp' })
  @DefPost('create')
  async create(
    @Body() data: CreateEmergencyBroadcastDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Danh sách phát khẩn cấp phân trang' })
  @DefPost('pagination')
  async pagination(
    @CurrentUser() user: UserDto,
    @Body() body: PaginationDto<FilterEmergencyBroadcastDto>,
  ) {
    return await this.service.pagination(user, body);
  }

  @ApiOperation({ summary: 'Cập nhật phát khẩn cấp' })
  @DefPost('update')
  async update(
    @Body() data: UpdateEmergencyBroadcastDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(user, data);
  }

  @ApiOperation({ summary: 'Xóa phát khẩn cấp' })
  @DefPost('delete')
  async delete(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.delete(user, data);
  }

  @ApiOperation({ summary: 'Chi tiết phát khẩn cấp' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.findById(user, body);
  }

  @ApiOperation({ summary: 'Bật/Tắt trạng thái hoạt động phát khẩn cấp' })
  @DefPost('toggle-status')
  async toggleStatus(
    @Body() data: IdDto & { isActive: boolean },
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.toggleStatus(user, data);
  }
}
