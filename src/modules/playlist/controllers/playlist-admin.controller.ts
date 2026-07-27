import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  AddPlaylistItemDto,
  CreatePlaylistDto,
  CreatePlaylistTargetDto,
  FilterPlaylistDto,
  ListPlaylistTargetDto,
  RejectPlaylistDto,
  ReorderPlaylistItemsDto,
  UpdatePlaylistDto,
  UpdatePlaylistItemDto,
  UpdatePlaylistTargetDto,
} from '../dto';
import { PlaylistItemService } from '../playlist-item.service';
import { PlaylistTargetService } from '../playlist-target.service';
import { PlaylistService } from '../playlist.service';

@ApiTags('Admin - Playlist')
@DefController('playlist')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class PlaylistAdminController {
  constructor(
    private readonly service: PlaylistService,
    private readonly itemService: PlaylistItemService,
    private readonly targetService: PlaylistTargetService,
  ) {}

  @ApiOperation({ summary: 'Danh sách playlist phân trang' })
  @DefPost('pagination')
  async pagination(
    @Body() body: PaginationDto<FilterPlaylistDto>,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.pagination(user, body);
  }

  @ApiOperation({ summary: 'Chi tiết playlist (kèm items + layout)' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Tạo mới playlist (status=DRAFT)' })
  @DefPost('create')
  async create(@Body() data: CreatePlaylistDto, @CurrentUser() user: UserDto) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật playlist (chỉ khi DRAFT/REJECTED)' })
  @DefPost('update')
  async update(@Body() data: UpdatePlaylistDto, @CurrentUser() user: UserDto) {
    return await this.service.update(user, data);
  }

  @ApiOperation({ summary: 'Đổi trạng thái hoạt động' })
  @DefPost('toggle-status')
  async toggleStatus(
    @Body() data: IdDto & { isDeleted: boolean },
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.toggleStatus(user, data);
  }

  @ApiOperation({ summary: 'Gửi yêu cầu duyệt: DRAFT/REJECTED → PENDING' })
  @DefPost('submit-approval')
  async submitApproval(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.submitApproval(user, data);
  }

  @ApiOperation({ summary: 'Phê duyệt playlist: PENDING → APPROVED' })
  @DefPost('approve')
  async approve(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.approve(user, data);
  }

  @ApiOperation({ summary: 'Từ chối playlist: PENDING → REJECTED' })
  @DefPost('reject')
  async reject(@Body() data: RejectPlaylistDto, @CurrentUser() user: UserDto) {
    return await this.service.reject(user, data);
  }

  @ApiOperation({ summary: 'Thêm media vào zone trong playlist' })
  @DefPost('items/add')
  async addItem(
    @Body() data: AddPlaylistItemDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.itemService.addItem(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật playlist item' })
  @DefPost('items/update')
  async updateItem(
    @Body() data: UpdatePlaylistItemDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.itemService.updateItem(user, data);
  }

  @ApiOperation({ summary: 'Xóa media khỏi playlist' })
  @DefPost('items/remove')
  async removeItem(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.itemService.removeItem(user, data.id);
  }

  @ApiOperation({ summary: 'Sắp xếp lại thứ tự items trong zone' })
  @DefPost('items/reorder')
  async reorderItems(
    @Body() data: ReorderPlaylistItemsDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.itemService.reorderItems(user, data);
  }

  @ApiOperation({ summary: 'Tạo lịch phát (chỉ khi playlist APPROVED)' })
  @DefPost('targets/create')
  async createTarget(
    @Body() data: CreatePlaylistTargetDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.targetService.create(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật lịch phát' })
  @DefPost('targets/update')
  async updateTarget(
    @Body() data: UpdatePlaylistTargetDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.targetService.update(user, data);
  }

  @ApiOperation({ summary: 'Xóa lịch phát' })
  @DefPost('targets/delete')
  async deleteTarget(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.targetService.delete(user, data.id);
  }

  @ApiOperation({ summary: 'Danh sách lịch phát theo playlist' })
  @DefPost('targets/list')
  async listTargets(@Body() data: ListPlaylistTargetDto) {
    return await this.targetService.listByPlaylist(data);
  }
}
