import { Body, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { DefController, DefPost } from '~/core/decorator';
import { PaginationDto } from '~/dto';
import { ProofOfPlayFilterDto } from './proof-of-play.dto';
import { ProofOfPlayService } from './proof-of-play.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('ProofOfPlay')
@DefController('proof-of-play')
export class ProofOfPlayController {
  constructor(private readonly service: ProofOfPlayService) {}

  @ApiOperation({ summary: 'Phân trang lịch sử phát (Proof of Play)' })
  @DefPost('pagination')
  async pagination(@Body() data: PaginationDto<ProofOfPlayFilterDto>) {
    return this.service.pagination(data);
  }

  @ApiOperation({ summary: 'Thống kê KPI tổng hợp lịch sử phát' })
  @DefPost('kpi-stats')
  async kpiStats(@Body() data: ProofOfPlayFilterDto) {
    return this.service.kpiStats(data);
  }

  @ApiOperation({ summary: 'Xu hướng phát theo ngày (dữ liệu biểu đồ)' })
  @DefPost('daily-trend')
  async dailyTrend(@Body() data: ProofOfPlayFilterDto) {
    return this.service.dailyTrend(data);
  }
}
