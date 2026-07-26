import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { DefController, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto } from '../../dto';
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
}
