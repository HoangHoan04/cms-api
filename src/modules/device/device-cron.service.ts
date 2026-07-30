import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { LessThan } from 'typeorm';
import { EDeviceStatusEnum } from '~/common/enums';
import { DeviceRepository } from '~/repositories';
import { SocketGatewayService } from '../socket/socket.service';

/** Thoi gian toi da khong nhan heartbeat truoc khi coi la OFFLINE (3 phut) */
const OFFLINE_THRESHOLD_MS = 3 * 60 * 1000;

@Injectable()
export class DeviceCronService {
  private readonly logger = new Logger(DeviceCronService.name);

  constructor(
    private readonly repo: DeviceRepository,
    private readonly socketService: SocketGatewayService,
  ) { }

  /**
   * Chay moi 2 phut: Quet thiet bi ONLINE chua gui heartbeat trong 3 phut
   * -> chuyen sang OFFLINE va emit socket event toi admin.
   * CronE
   */
  @Cron('0 */2 * * * *')
  async checkOfflineDevices() {
    const thresholdTime = new Date(Date.now() - OFFLINE_THRESHOLD_MS);

    const staleDevices = await this.repo.find({
      where: {
        status: EDeviceStatusEnum.ONLINE.code,
        lastPingAt: LessThan(thresholdTime),
        isDeleted: false,
      },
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
