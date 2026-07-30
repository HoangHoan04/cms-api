import { Body, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import {
  CreateEmployeeDto,
  FilterEmployeeDto,
  UpdateEmployeeDto,
} from '../dto';
import { EmployeeService } from '../employee.service';

@ApiTags('Admin - Employee')
@DefController('Employee')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class EmployeeAdminController {
  constructor(private readonly service: EmployeeService) {}

  @ApiOperation({ summary: 'Tạo mới' })
  @DefPost('create')
  async create(@Body() data: CreateEmployeeDto, @CurrentUser() user: UserDto) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Lấy danh sách với bộ lọc' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterEmployeeDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Cập nhật' })
  @DefPost('update')
  async update(@Body() data: UpdateEmployeeDto, @CurrentUser() user: UserDto) {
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
