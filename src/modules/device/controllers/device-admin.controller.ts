import { Body, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { CurrentUser, DefController, DefGet, DefPost } from '~/core/decorator';
import { IdDto, PaginationDto, UserDto } from '~/dto';
import { DeviceService } from '../device.service';
import {
  FilterDeviceDto,
  PairDeviceDto,
  SendCommandDto,
  UpdateDeviceDto,
} from '../dto';

@ApiTags('Admin - Device')
@DefController('device')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class DeviceAdminController {
  constructor(private readonly service: DeviceService) { }

  @ApiOperation({ summary: 'Dò tìm thiết bị local cùng mạng Wi-Fi' })
  @DefGet('discover-local')
  async discoverLocal(@Req() req: any) {
    const clientIp =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.ip ||
      req.connection?.remoteAddress ||
      '';
    return await this.service.discoverLocalDevices(clientIp);
  }

  @ApiOperation({ summary: 'Kết nối (pair) thiết bị bằng mã' })
  @DefPost('pair')
  async pair(@Body() data: PairDeviceDto, @CurrentUser() user: UserDto) {
    return await this.service.pairDevice(data, user);
  }

  @ApiOperation({ summary: 'Danh sách thiết bị' })
  @DefPost('pagination')
  async pagination(@Body() body: PaginationDto<FilterDeviceDto>) {
    return await this.service.pagination(body);
  }

  @ApiOperation({ summary: 'Lấy danh sách nhóm thiết bị để chọn' })
  @DefPost('select-box')
  async selectBox() {
    return await this.service.selectBox();
  }

  @ApiOperation({ summary: 'Chi tiết thiết bị' })
  @DefPost('find-by-id')
  async findById(@Body() body: IdDto) {
    return await this.service.findById(body);
  }

  @ApiOperation({ summary: 'Cập nhật thiết bị' })
  @DefPost('update')
  async update(@Body() data: UpdateDeviceDto, @CurrentUser() user: UserDto) {
    return await this.service.update(data, user);
  }

  @ApiOperation({ summary: 'Danh sách lệnh thiết bị' })
  @DefGet('commands/:deviceId')
  async commands(@Param('deviceId') deviceId: string) {
    return await this.service.getCommands(deviceId);
  }

  @ApiOperation({ summary: 'Danh sách ảnh chụp màn hình' })
  @DefGet('screenshots/:deviceId')
  async screenshots(@Param('deviceId') deviceId: string) {
    return await this.service.getScreenshots(deviceId);
  }

  @ApiOperation({ summary: 'Bật/tắt trạng thái thiết bị' })
  @DefPost('toggle-status')
  async toggleStatus(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.toggleStatus(data, user);
  }

  @ApiOperation({ summary: 'Duyệt kích hoạt thiết bị' })
  @DefPost('approve')
  async approve(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.approveDevice(data, user);
  }

  @ApiOperation({ summary: 'Xóa thiết bị' })
  @DefPost('delete')
  async delete(@Body() data: IdDto, @CurrentUser() user: UserDto) {
    return this.service.delete(data, user);
  }

  @ApiOperation({ summary: 'Gửi lệnh tới thiết bị' })
  @DefPost('send-command')
  async sendCommand(
    @Body() data: SendCommandDto,
    @CurrentUser() user: UserDto,
  ) {
    return await this.service.sendCommand(data, user);
  }

  @ApiOperation({ summary: 'Lịch sử heartbeat của thiết bị' })
  @DefGet('heartbeats/:deviceId')
  async heartbeats(@Param('deviceId') deviceId: string) {
    return await this.service.getHeartbeats(deviceId);
  }
}
