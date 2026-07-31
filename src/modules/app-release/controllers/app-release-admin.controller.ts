import { Body, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { AppReleaseService } from '../app-release.service';
import {
  CreateAppReleaseDto,
  FilterAppReleaseDto,
  UpdateAppReleaseDto,
} from '../dto';
import { appReleaseUploadOptions } from '../upload-storage';

@ApiTags('Admin - App Release')
@DefController('app-release')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class AppReleaseAdminController {
  constructor(private readonly service: AppReleaseService) {}

  @ApiOperation({ summary: 'Danh sách bản phát hành' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterAppReleaseDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Chi tiết bản phát hành' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Tạo bản phát hành, kèm upload file cài đặt' })
  @ApiConsumes('multipart/form-data')
  @DefPost('create')
  @UseInterceptors(FileInterceptor('file', appReleaseUploadOptions))
  async create(
    @Body() data: CreateAppReleaseDto,
    @CurrentUser() user: UserDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return await this.service.create(data, user, file);
  }

  @ApiOperation({ summary: 'Cập nhật bản phát hành' })
  @ApiConsumes('multipart/form-data')
  @DefPost('update')
  @UseInterceptors(FileInterceptor('file', appReleaseUploadOptions))
  async update(
    @Body() data: UpdateAppReleaseDto,
    @CurrentUser() user: UserDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return await this.service.update(data, user, file);
  }

  @ApiOperation({ summary: 'Bật/tắt phát hành' })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Xóa bản phát hành' })
  @DefPost('remove')
  async remove(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return await this.service.remove(data, user);
  }
}
