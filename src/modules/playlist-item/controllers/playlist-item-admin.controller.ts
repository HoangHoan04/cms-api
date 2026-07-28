import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, UserDto } from '~/dto';
import {
  AddPlaylistItemDto,
  ListPlaylistItemDto,
  ReorderPlaylistItemsDto,
  UpdatePlaylistItemDto,
} from '../dto';
import { PlaylistItemService } from '../playlist-item.service';

@ApiTags('Admin - Playlist Item')
@DefController('playlist-item')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class PlaylistItemAdminController {
  constructor(private readonly service: PlaylistItemService) {}

  @ApiOperation({ summary: 'Danh sách items theo playlist' })
  @DefPost('list')
  async list(@Body() data: ListPlaylistItemDto, @CurrentUser() user: UserDto) {
    return await this.service.listByPlaylist(user, data);
  }

  @ApiOperation({ summary: 'Thêm media vào zone trong playlist' })
  @DefPost('add')
  async addItem(
    @Body() data: AddPlaylistItemDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.addItem(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật playlist item' })
  @DefPost('update')
  async updateItem(
    @Body() data: UpdatePlaylistItemDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.updateItem(user, data);
  }

  @ApiOperation({ summary: 'Xóa media khỏi playlist' })
  @DefPost('remove')
  async removeItem(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.removeItem(user, data);
  }

  @ApiOperation({ summary: 'Sắp xếp lại thứ tự items trong zone' })
  @DefPost('reorder')
  async reorderItems(
    @Body() data: ReorderPlaylistItemsDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.reorderItems(user, data);
  }
}
