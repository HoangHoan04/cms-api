import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '../../dto';
import { UserService } from './user.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('User')
@DefController('user')
export class UserController {
  constructor(private readonly service: UserService) {}

  @ApiOperation({ summary: 'Hàm phân trang' })
  @DefPost('pagination')
  public async pagination(@Body() data: PaginationDto) {
    return this.service.pagination(data);
  }

  @ApiOperation({ summary: 'Hàm tìm kiếm theo id' })
  @DefPost('find-by-id')
  public async findById(@Body() data: IdDto) {
    return this.service.findById(data);
  }

  @ApiOperation({ summary: 'Đảo trạng thái active/deactive của công ty' })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }
}
