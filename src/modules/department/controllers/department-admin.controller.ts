import { Body, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DepartmentService } from '../department.service';
import {
  CreateDepartmentDto,
  FilterDepartmentDto,
  UpdateDepartmentDto,
} from '../dto';

@ApiTags('Admin - Department')
@DefController('department')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class DepartmentAdminController {
  constructor(private readonly service: DepartmentService) {}

  @ApiOperation({ summary: 'Tạo mới' })
  @DefPost('create')
  async create(
    @Body() data: CreateDepartmentDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Lấy danh sách với bộ lọc' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterDepartmentDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Cập nhật' })
  @DefPost('update')
  async update(
    @Body() data: UpdateDepartmentDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.update(data, user);
  }

  @ApiOperation({ summary: 'Chi tiết' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Đảo trạng thái active/deactive của phòng ban' })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Lấy danh sách phòng ban để chọn' })
  @DefPost('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }

  @ApiOperation({ summary: 'Nhập Excel' })
  @DefPost('import-excel')
  @UseInterceptors(FileInterceptor('file'))
  async importExcel(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.importExcel(user, file);
  }
}
