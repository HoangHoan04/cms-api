import { Param, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { GLOBAL_PREFIX } from '~/common/constants';
import { DeviceAuthGuard } from '~/common/guards';
import { DefController, DefGet } from '~/core/decorator';
import { AppReleaseService } from '../app-release.service';
import { CheckAppUpdateDto } from '../dto';

/** URL tuyệt đối để thiết bị tải file, tôn trọng proxy nếu có. */
function resolveApiBaseUrl(req: Request): string {
  const proto =
    (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() ||
    req.protocol;
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host');
  return `${proto}://${host}/${GLOBAL_PREFIX.API}`;
}

@ApiTags('Player - App Update')
@DefController('app-update')
export class AppReleasePlayerController {
  constructor(private readonly service: AppReleaseService) {}

  @ApiOperation({ summary: 'Kiểm tra có bản cập nhật mới không' })
  @ApiBearerAuth()
  @UseGuards(DeviceAuthGuard)
  @DefGet('check')
  async check(@Query() query: CheckAppUpdateDto, @Req() req: Request) {
    return await this.service.checkUpdate(query, resolveApiBaseUrl(req));
  }

  /**
   * electron-updater tự gọi URL này và không gửi token thiết bị được, nên route
   * để mở. Nội dung chỉ là bộ cài công khai, không kèm dữ liệu khách hàng.
   */
  @ApiOperation({
    summary: 'Tải file kênh cập nhật (latest*.yml) hoặc file cài đặt',
  })
  @DefGet(':platform/:filename')
  async serveFile(
    @Param('platform') platform: string,
    @Param('filename') filename: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    await this.service.serveUpdateFile(
      platform,
      filename,
      resolveApiBaseUrl(req),
      res,
    );
  }
}
