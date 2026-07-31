import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { IsNull, LessThan } from 'typeorm';
import { EDeviceStatusEnum } from '~/common/enums';
import { configEnv } from '~/config/env';
import { DeviceRepository } from '~/repositories';
import { SocketGatewayService } from '../socket/socket.service';

@Injectable()
export class DeviceCronService {
  private readonly logger = new Logger(DeviceCronService.name);

  constructor(
    private readonly repo: DeviceRepository,
    private readonly socketService: SocketGatewayService,
  ) { }

  /**
   * Chay moi 2 phut: Quet thiet bi ONLINE chua gui heartbeat trong 3 phut (hoac thoi gian cau hinh qua env)
   * -> chuyen sang OFFLINE va emit socket event toi admin.
   * CronE
   */
  @Cron('0 */2 * * * *')
  async checkOfflineDevices() {
    const offlineThresholdMs = (configEnv().DEVICE_HEARTBEAT_TTL_SEC || 180) * 1000;
    const thresholdTime = new Date(Date.now() - offlineThresholdMs);

    const staleDevices = await this.repo.find({
      where: [
        {
          status: EDeviceStatusEnum.ONLINE.code,
          lastPingAt: LessThan(thresholdTime),
          isDeleted: false,
        },
        {
          status: EDeviceStatusEnum.ONLINE.code,
          lastPingAt: IsNull(),
          isDeleted: false,
        },
      ],
      select: {
        id: true,
        name: true,
        deviceCode: true,
      },
    });

    if (staleDevices.length === 0) return;

    this.logger.log(
      `[DeviceCron] Chuyen ${staleDevices.length} thiet bi sang OFFLINE do mat heartbeat`,
    );

    for (const device of staleDevices) {
      await this.repo.update(
        { id: device.id },
        {
          status: EDeviceStatusEnum.OFFLINE.code,
          updatedAt: new Date(),
        },
      );

      this.socketService.sendDeviceStatusUpdate({
        deviceId: device.id,
        deviceName: device.name || device.deviceCode,
        status: EDeviceStatusEnum.OFFLINE.code,
      });
    }
  }
}
