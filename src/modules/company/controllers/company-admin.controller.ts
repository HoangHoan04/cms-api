import { Body, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { CompanyService } from '../company.service';
import { CreateCompanyDto, FilterCompanyDto, UpdateCompanyDto } from '../dto';

@ApiTags('Admin - Company')
@DefController('company')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class CompanyAdminController {
  constructor(private readonly service: CompanyService) {}

  @ApiOperation({ summary: 'Tạo mới' })
  @DefPost('create')
  async create(@Body() data: CreateCompanyDto, @CurrentUser() user: UserDto) {
    return await this.service.create(user, data);
  }

  @ApiOperation({ summary: 'Lấy danh sách với bộ lọc' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterCompanyDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Cập nhật' })
  @DefPost('update')
  async update(@Body() data: UpdateCompanyDto, @CurrentUser() user: UserDto) {
    return await this.service.update(data, user);
  }

  @ApiOperation({ summary: 'Chi tiết' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Đảo trạng thái active/deactive của công ty' })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Lấy danh sách công ty để chọn' })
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
