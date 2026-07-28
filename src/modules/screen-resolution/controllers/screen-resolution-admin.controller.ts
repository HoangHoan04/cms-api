import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { ScreenResolutionService } from '../screen-resolution.service';
import {
  CreateScreenResolutionDto,
  FilterScreenResolutionDto,
  UpdateScreenResolutionDto,
} from '../dto';

@ApiTags('Admin - Screen Resolution')
@DefController('screen-resolution')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ScreenResolutionAdminController {
  constructor(private readonly service: ScreenResolutionService) {}

  @ApiOperation({ summary: 'Tạo mới độ phân giải' })
  @DefPost('create')
  async create(
    @Body() data: CreateScreenResolutionDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Lấy danh sách độ phân giải với bộ lọc' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterScreenResolutionDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Cập nhật độ phân giải' })
  @DefPost('update')
  async update(
    @Body() data: UpdateScreenResolutionDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(data, user);
  }

  @ApiOperation({ summary: 'Chi tiết độ phân giải' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({
    summary: 'Đảo trạng thái active/deactive của độ phân giải',
  })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Lấy danh sách độ phân giải để chọn' })
  @DefPost('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }
}
