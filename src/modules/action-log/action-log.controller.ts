import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { DefController, DefPost } from '~/core/decorator';
import { PaginationDto } from '../../dto';
import { ActionLogService } from './action-log.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('ActionLog')
@DefController('action-log')
export class ActionLogController {
  constructor(private readonly service: ActionLogService) {}

  @ApiOperation({ summary: 'Hàm phân trang' })
  @DefPost('pagination')
  public async pagination(@Body() data: PaginationDto) {
    return this.service.pagination(data);
  }
}
