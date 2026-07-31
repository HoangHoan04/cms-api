import { createHash } from 'crypto';
import {
  Body,
  Headers,
  Param,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { DeviceAuthGuard } from '~/common/guards';
import {
  CurrentDevice,
  DefController,
  DefDelete,
  DefGet,
  DefPost,
} from '~/core/decorator';
import { DeviceEntity } from '~/entities';
import { DeviceService } from '../device.service';
import {
  AckCommandDto,
  ContentSyncReportDto,
  HeartbeatDto,
  ProofOfPlayDto,
  RefreshDeviceTokenDto,
  RequestPairingCodeDto,
  UploadScreenshotDto,
} from '../dto';

@ApiTags('Player - Device')
@DefController('device')
export class DevicePlayerController {
  constructor(private readonly service: DeviceService) {}

  @ApiOperation({ summary: 'Player yêu cầu mã pairing' })
  @DefPost('pairing/request')
  async requestPairingCode(@Body() data: RequestPairingCodeDto, @Req() req: any) {
    const clientIp =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.ip ||
      req.connection?.remoteAddress ||
      '';
    return await this.service.requestPairingCode(data, clientIp);
  }

  @ApiOperation({ summary: 'Player poll trạng thái pairing' })
  @DefGet('pairing/status/:code')
  async getPairingStatus(@Param('code') code: string) {
    return await this.service.getPairingStatus(code);
  }

  @ApiOperation({ summary: 'Refresh token thiết bị' })
  @DefPost('token/refresh')
  async refreshToken(@Body() data: RefreshDeviceTokenDto) {
    return await this.service.refreshDeviceToken(data);
  }

  @ApiOperation({ summary: 'Gửi heartbeat' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefPost('heartbeat/:deviceId')
  async heartbeat(
    @Param('deviceId') deviceId: string,
    @Body() data: HeartbeatDto,
    @CurrentDevice() device: DeviceEntity,
    @Req() req: any,
  ) {
    const clientIp =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.ip ||
      req.connection?.remoteAddress ||
      '';
    return await this.service.recordHeartbeat(device, data, clientIp);
  }

  @ApiOperation({ summary: 'Lấy danh sách lệnh PENDING' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefGet('commands/:deviceId')
  async pollCommands(@CurrentDevice() device: DeviceEntity) {
    return await this.service.pollCommands(device);
  }

  @ApiOperation({ summary: 'Xác nhận thực thi lệnh' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefPost('commands/ack/:commandId')
  async ackCommand(
    @Param('commandId') commandId: string,
    @Body() data: AckCommandDto,
  ) {
    return await this.service.ackCommand(commandId, data);
  }

  @ApiOperation({ summary: 'Resolve nội dung hiện tại' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefGet('resolve-content/:deviceId')
  async resolveContent(
    @CurrentDevice() device: DeviceEntity,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Headers('if-none-match') ifNoneMatch?: string,
  ) {
    const result = await this.service.resolveContent(device);
    const payload = JSON.stringify(result?.data ?? result);
    const etag = `"${createHash('sha1').update(payload).digest('hex')}"`;

    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'private, max-age=30');

    const clientTag = ifNoneMatch || req.headers['if-none-match'];
    if (clientTag && clientTag === etag) {
      res.status(304);
      return;
    }

    return result;
  }

  @ApiOperation({ summary: 'Báo cáo trạng thái đồng bộ media' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefPost('content-sync/report')
  async reportContentSync(
    @Body() data: ContentSyncReportDto,
    @CurrentDevice() device: DeviceEntity,
  ) {
    return await this.service.reportContentSync(device, data);
  }

  @ApiOperation({ summary: 'Ghi nhận proof of play' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefPost('proof-of-play')
  async recordProofOfPlay(
    @Body() data: ProofOfPlayDto,
    @CurrentDevice() device: DeviceEntity,
  ) {
    return await this.service.recordProofOfPlay(device, data);
  }

  @ApiOperation({ summary: 'Upload ảnh chụp màn hình từ Player' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefPost('screenshots')
  async uploadScreenshot(
    @Body() data: UploadScreenshotDto,
    @CurrentDevice() device: DeviceEntity,
  ) {
    return await this.service.saveScreenshot(device, data);
  }

  @ApiOperation({ summary: 'Player di chuyển playlist target' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefPost('playlist-target/:targetId/move')
  async movePlaylistTarget(
    @Param('targetId') targetId: string,
    @Body() data: { action: 'up' | 'down' | 'top' | 'bottom' },
    @CurrentDevice() device: DeviceEntity,
  ) {
    return await this.service.movePlaylistTarget(
      device,
      targetId,
      data.action,
    );
  }

  @ApiOperation({ summary: 'Player xóa playlist target' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefDelete('playlist-target/:targetId')
  async deletePlaylistTarget(
    @Param('targetId') targetId: string,
    @CurrentDevice() device: DeviceEntity,
  ) {
    return await this.service.deletePlaylistTarget(device, targetId);
  }
}
