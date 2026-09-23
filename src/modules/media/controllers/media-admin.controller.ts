import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  CreateMediaDto,
  FilterMediaDto,
  UpdateMediaDto,
  UpdateMediaStatusDto,
} from '../dto';
import { MediaService } from '../media.service';

@ApiTags('Admin - Media')
@DefController('media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class MediaAdminController {
  constructor(private readonly service: MediaService) {}

  @ApiOperation({ summary: 'Danh sách media phân trang' })
  @DefPost('pagination')
  async pagination(
    @Body() body: PaginationDto<FilterMediaDto>,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.pagination(user, body);
  }

  @ApiOperation({ summary: 'Chi tiết media' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Tạo mới media' })
  @DefPost('create')
  async create(
    @Body() data: CreateMediaDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Cập nhật media' })
  @DefPost('update')
  async update(
    @Body() data: UpdateMediaDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(user, data);
  }

  @ApiOperation({ summary: 'Đổi trạng thái hoạt động' })
  @DefPost('toggle-status')
  async toggleStatus(
    @Body() data: UpdateMediaStatusDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.toggleStatus(user, data);
  }

  @ApiOperation({ summary: 'Danh sách media để chọn (combobox)' })
  @DefPost('select-box')
  async selectBox(@CurrentUser() user: UserDto) {
    return await this.service.selectBox(user);
  }

  @ApiOperation({ summary: 'Lấy thông tin video từ YouTube' })
  @DefPost('youtube-info')
  async getYoutubeInfo(@Body() body: { url: string }) {
    return await this.service.getYoutubeInfo(body.url);
  }

  @ApiOperation({ summary: 'Tải và nhập video/audio từ YouTube thành Media' })
  @DefPost('import-youtube')
  async importYoutube(
    @Body() data: any,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.importYoutube(user, data);
  }
}
