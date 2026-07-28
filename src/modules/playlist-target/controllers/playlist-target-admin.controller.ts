import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, UserDto } from '~/dto';
import {
  CreatePlaylistTargetDto,
  ListPlaylistTargetDto,
  TogglePlaylistTargetStatusDto,
  UpdatePlaylistTargetDto,
} from '../dto';
import { PlaylistTargetService } from '../playlist-target.service';

@ApiTags('Admin - Playlist Target')
@DefController('playlist-target')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class PlaylistTargetAdminController {
  constructor(private readonly service: PlaylistTargetService) {}

  @ApiOperation({ summary: 'Tạo lịch phát (chỉ khi playlist APPROVED)' })
  @DefPost('create')
  async create(
    @Body() data: CreatePlaylistTargetDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật lịch phát' })
  @DefPost('update')
  async update(
    @Body() data: UpdatePlaylistTargetDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(user, data);
  }

  @ApiOperation({ summary: 'Xóa lịch phát' })
  @DefPost('delete')
  async delete(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.delete(user, data);
  }

  @ApiOperation({ summary: 'Chi tiết lịch phát' })
  @DefPost('find-by-id')
  async findById(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.findById(user, data);
  }

  @ApiOperation({ summary: 'Danh sách lịch phát theo playlist' })
  @DefPost('list')
  async list(@Body() data: ListPlaylistTargetDto, @CurrentUser() user: UserDto) {
    return await this.service.listByPlaylist(user, data);
  }

  @ApiOperation({ summary: 'Bật/tắt lịch phát' })
  @DefPost('toggle-status')
  async toggleStatus(
    @Body() data: TogglePlaylistTargetStatusDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.toggleStatus(user, data);
  }
}
