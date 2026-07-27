import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  CreateLayoutDto,
  FilterLayoutDto,
  UpdateLayoutDto,
  UpdateLayoutStatusDto,
} from '../dto';
import { LayoutService } from '../layout.service';

@ApiTags('Admin - Layout')
@DefController('layout')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class LayoutAdminController {
  constructor(private readonly service: LayoutService) {}

  @ApiOperation({ summary: 'Danh sách layout phân trang' })
  @DefPost('pagination')
  async pagination(
    @Body() body: PaginationDto<FilterLayoutDto>,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.pagination(user, body);
  }

  @ApiOperation({ summary: 'Chi tiết layout' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Tạo mới layout' })
  @DefPost('create')
  async create(
    @Body() data: CreateLayoutDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật layout' })
  @DefPost('update')
  async update(
    @Body() data: UpdateLayoutDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(user, data);
  }

  @ApiOperation({ summary: 'Đổi trạng thái hoạt động' })
  @DefPost('toggle-status')
  async toggleStatus(
    @Body() data: UpdateLayoutStatusDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.toggleStatus(user, data);
  }

  @ApiOperation({ summary: 'Danh sách layout để chọn (combobox)' })
  @DefPost('select-box')
  async selectBox(@CurrentUser() user: UserDto) {
    return await this.service.selectBox(user);
  }
}
