import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  CreatePlaylistDto,
  FilterPlaylistDto,
  RejectPlaylistDto,
  UpdatePlaylistDto,
  UpdatePlaylistStatusDto,
} from '../dto';
import { PlaylistService } from '../playlist.service';

@ApiTags('Admin - Playlist')
@DefController('playlist')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class PlaylistAdminController {
  constructor(private readonly service: PlaylistService) {}

  @ApiOperation({ summary: 'Danh sách playlist phân trang' })
  @DefPost('pagination')
  async pagination(
    @Body() body: PaginationDto<FilterPlaylistDto>,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.pagination(user, body);
  }

  @ApiOperation({ summary: 'Chi tiết playlist (kèm items, targets, layout)' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.findById(user, body);
  }

  @ApiOperation({ summary: 'Tạo mới playlist (status=DRAFT)' })
  @DefPost('create')
  async create(@Body() data: CreatePlaylistDto, @CurrentUser() user: UserDto) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật playlist (chỉ khi chưa APPROVED)' })
  @DefPost('update')
  async update(@Body() data: UpdatePlaylistDto, @CurrentUser() user: UserDto) {
    return await this.service.update(user, data);
  }

  @ApiOperation({ summary: 'Đổi trạng thái hoạt động' })
  @DefPost('toggle-status')
  async toggleStatus(
    @Body() data: UpdatePlaylistStatusDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.toggleStatus(user, data);
  }

  @ApiOperation({ summary: 'Gửi yêu cầu duyệt: DRAFT → PENDING_APPROVAL' })
  @DefPost('submit-approval')
  async submitApproval(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.submitApproval(user, data);
  }

  @ApiOperation({ summary: 'Phê duyệt playlist: PENDING_APPROVAL → APPROVED' })
  @DefPost('approve')
  async approve(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.approve(user, data);
  }

  @ApiOperation({ summary: 'Từ chối playlist: PENDING_APPROVAL → REJECTED' })
  @DefPost('reject')
  async reject(@Body() data: RejectPlaylistDto, @CurrentUser() user: UserDto) {
    return await this.service.reject(user, data);
  }

  @ApiOperation({ summary: 'Danh sách playlist đã duyệt để chọn' })
  @DefPost('select-box')
  async selectBox(@CurrentUser() user: UserDto) {
    return await this.service.selectBox(user);
  }
}
