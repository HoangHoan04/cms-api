import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { TimeSlotService } from '../time-slot.service';
import {
  CreateTimeSlotDto,
  FilterTimeSlotDto,
  UpdateTimeSlotDto,
} from '../dto';

@ApiTags('Admin - Time Slot')
@DefController('time-slot')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class TimeSlotAdminController {
  constructor(private readonly service: TimeSlotService) {}

  @ApiOperation({ summary: 'Tạo mới khung giờ phát' })
  @DefPost('create')
  async create(
    @Body() data: CreateTimeSlotDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Danh sách khung giờ phát phân trang' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterTimeSlotDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Cập nhật khung giờ phát' })
  @DefPost('update')
  async update(
    @Body() data: UpdateTimeSlotDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(data, user);
  }

  @ApiOperation({ summary: 'Chi tiết khung giờ phát' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Đảo trạng thái active/deactive khung giờ phát' })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Danh sách khung giờ phát để chọn' })
  @DefPost('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }
}
