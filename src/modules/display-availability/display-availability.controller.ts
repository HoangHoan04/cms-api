import { Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { DefController, DefGet, DefPost } from '~/core/decorator';
import { PaginationDto } from '~/dto';
import {
  DeviceTimelineFilterDto,
  DisplayAvailabilityFilterDto,
} from './display-availability.dto';
import { DisplayAvailabilityService } from './display-availability.service';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('DisplayAvailability')
@DefController('display-availability')
export class DisplayAvailabilityController {
  constructor(private readonly service: DisplayAvailabilityService) {}

  @ApiOperation({ summary: 'Chỉ số KPI hoạt động màn hình' })
  @DefPost('kpi-stats')
  async kpiStats(@Body() data: DisplayAvailabilityFilterDto) {
    return this.service.kpiStats(data);
  }

  @ApiOperation({ summary: 'Biểu đồ xu hướng uptime theo ngày' })
  @DefPost('trend')
  async trend(@Body() data: DisplayAvailabilityFilterDto) {
    return this.service.trend(data);
  }

  @ApiOperation({ summary: 'Bảng phân trang độ khả dụng màn hình' })
  @DefPost('pagination')
  async pagination(
    @Body() data: PaginationDto<DisplayAvailabilityFilterDto>,
  ) {
    return this.service.pagination(data);
  }

  @ApiOperation({ summary: 'Xem lịch sử timeline nhịp tim của một màn hình' })
  @DefGet('device-timeline/:deviceId')
  async deviceTimeline(
    @Param('deviceId') deviceId: string,
    @Query() filter: DeviceTimelineFilterDto,
  ) {
    return this.service.deviceTimeline(deviceId, filter);
  }
}
