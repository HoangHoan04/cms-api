import { Injectable, NotFoundException } from '@nestjs/common';
import { Between, In, IsNull, LessThan, Not } from 'typeorm';
import { EDeviceStatusEnum } from '~/common/enums';
import { toLocalDay } from '~/common/helpers';
import { configEnv } from '~/config/env';
import { PaginationDto } from '~/dto';
import { DeviceEntity } from '~/entities';
import {
  BranchRepository,
  DeviceGroupRepository,
  DeviceHeartbeatRepository,
  DeviceRepository,
} from '~/repositories';
import {
  DeviceTimelineFilterDto,
  DisplayAvailabilityFilterDto,
} from './display-availability.dto';

@Injectable()
export class DisplayAvailabilityService {
  constructor(
    private readonly deviceRepo: DeviceRepository,
    private readonly heartbeatRepo: DeviceHeartbeatRepository,
    private readonly branchRepo: BranchRepository,
    private readonly groupRepo: DeviceGroupRepository,
  ) {}

  private parseDateRange(filter: DisplayAvailabilityFilterDto) {
    const now = new Date();
    const from = filter.fromDate
      ? new Date(filter.fromDate)
      : new Date(now.getFullYear(), now.getMonth(), 1);
    from.setHours(0, 0, 0, 0);

    const to = filter.toDate ? new Date(filter.toDate) : new Date(now);
    to.setHours(23, 59, 59, 999);

    // Phần chưa tới của hôm nay không được tính là thời gian mất kết nối
    return { from, to: new Date(Math.min(to.getTime(), now.getTime())) };
  }

  private async getFilteredDevices(filter: DisplayAvailabilityFilterDto) {
    const qb = this.deviceRepo
      .createQueryBuilder('device')
      .leftJoinAndSelect('device.branch', 'branch')
      .leftJoinAndSelect('device.deviceGroup', 'group')
      .where('device.isDeleted = :isDeleted', { isDeleted: false });

    if (filter.branchId) {
      qb.andWhere('device.branchId = :branchId', { branchId: filter.branchId });
    }
    if (filter.groupId) {
      qb.andWhere('device.groupId = :groupId', { groupId: filter.groupId });
    }
    if (filter.status) {
      qb.andWhere('device.status = :status', { status: filter.status });
    }
    if (filter.search?.trim()) {
      const search = `%${filter.search.trim()}%`;
      qb.andWhere('(device.name ILIKE :search OR device.deviceCode ILIKE :search)', {
        search,
      });
    }

    return qb.getMany();
  }

  async kpiStats(filter: DisplayAvailabilityFilterDto) {
    const devices = await this.getFilteredDevices(filter);
    const totalDevices = devices.length;

    if (totalDevices === 0) {
      return {
        message: 'Thành công',
        data: {
          totalDevices: 0,
          onlineDevices: 0,
          offlineDevices: 0,
          errorDevices: 0,
          avgAvailabilityRate: 100,
          totalUptimeHours: 0,
          totalDowntimeHours: 0,
          avgCpuUsage: 0,
          avgRamUsage: 0,
          avgTemperature: 0,
        },
      };
    }

    const { from, to } = this.parseDateRange(filter);
    const deviceIds = devices.map((d) => d.id);

    // Online/Offline count
    const onlineDevices = devices.filter(
      (d) => d.status === EDeviceStatusEnum.ONLINE.code,
    ).length;
    const offlineDevices = devices.filter(
      (d) => d.status === EDeviceStatusEnum.OFFLINE.code,
    ).length;
    const errorDevices = devices.filter(
      (d) => d.status === EDeviceStatusEnum.ERROR.code,
    ).length;

    // Heartbeats in range for performance averages
    const heartbeats = await this.heartbeatRepo
      .createQueryBuilder('hb')
      .where('hb.deviceId IN (:...deviceIds)', { deviceIds })
      .andWhere('hb.createdAt BETWEEN :from AND :to', { from, to })
      .select([
        'AVG(hb.cpuUsage) as "avgCpu"',
        'AVG(hb.ramUsage) as "avgRam"',
        'AVG(hb.temperature) as "avgTemp"',
        'COUNT(hb.id) as "totalHb"',
      ])
      .getRawOne();

    const avgCpuUsage = heartbeats?.avgCpu
      ? Math.round(parseFloat(heartbeats.avgCpu) * 10) / 10
      : 0;
    const avgRamUsage = heartbeats?.avgRam
      ? Math.round(parseFloat(heartbeats.avgRam) * 10) / 10
      : 0;
    const avgTemperature = heartbeats?.avgTemp
      ? Math.round(parseFloat(heartbeats.avgTemp) * 10) / 10
      : 0;

    // Tính tổng số giờ trong khoảng khảo sát
    const rangeMs = Math.max(0, to.getTime() - from.getTime());
    const rangeHours = rangeMs / (1000 * 60 * 60);

    // Tính tỷ lệ uptime cho từng thiết bị
    // Một thiết bị được coi là hoạt động nếu có heartbeat đều đặn hoặc status ONLINE
    // Chu kỳ heartbeat lấy mẫu là 5 phút => 12 lần/giờ
    const expectedHbPerHour = 12;
    const expectedTotalHbPerDevice = Math.max(1, rangeHours * expectedHbPerHour);

    // Lấy số lượng heartbeat của từng thiết bị trong khoảng thời gian này
    const hbCountPerDevice = await this.heartbeatRepo
      .createQueryBuilder('hb')
      .select('hb.deviceId', 'deviceId')
      .addSelect('COUNT(hb.id)', 'count')
      .where('hb.deviceId IN (:...deviceIds)', { deviceIds })
      .andWhere('hb.createdAt BETWEEN :from AND :to', { from, to })
      .groupBy('hb.deviceId')
      .getRawMany();

    const hbMap = new Map<string, number>();
    for (const item of hbCountPerDevice) {
      hbMap.set(item.deviceId, parseInt(item.count, 10));
    }

    let sumAvailability = 0;
    let totalUptimeHours = 0;
    let totalDowntimeHours = 0;

    for (const d of devices) {
      const actualHb = hbMap.get(d.id) || 0;
      let rate = 0;
      if (actualHb > 0) {
        // Tỷ lệ hoàn thành nhịp tim kỳ vọng (capped at 100%)
        rate = Math.min(100, Math.round((actualHb / expectedTotalHbPerDevice) * 1000) / 10);
      } else if (d.status === EDeviceStatusEnum.ONLINE.code) {
        rate = 100;
      } else {
        rate = 0;
      }
      sumAvailability += rate;
      const uptimeH = (rate / 100) * rangeHours;
      totalUptimeHours += uptimeH;
      totalDowntimeHours += rangeHours - uptimeH;
    }

    const avgAvailabilityRate =
      totalDevices > 0
        ? Math.round((sumAvailability / totalDevices) * 10) / 10
        : 100;

    return {
      message: 'Thành công',
      data: {
        totalDevices,
        onlineDevices,
        offlineDevices,
        errorDevices,
        avgAvailabilityRate,
        totalUptimeHours: Math.round(totalUptimeHours * 10) / 10,
        totalDowntimeHours: Math.round(totalDowntimeHours * 10) / 10,
        avgCpuUsage,
        avgRamUsage,
        avgTemperature,
      },
    };
  }

  async trend(filter: DisplayAvailabilityFilterDto) {
    const devices = await this.getFilteredDevices(filter);
    if (devices.length === 0) {
      return { message: 'Thành công', data: [] };
    }

    const { from, to } = this.parseDateRange(filter);
    const deviceIds = devices.map((d) => d.id);

    // Ngày tính theo giờ Việt Nam, không phụ thuộc múi giờ của cơ sở dữ liệu
    const localDay =
      "TO_CHAR(hb.createdAt AT TIME ZONE 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD')";

    // Lấy thống kê heartbeat theo từng ngày
    const rawTrend = await this.heartbeatRepo
      .createQueryBuilder('hb')
      .select(localDay, 'date')
      .addSelect('COUNT(DISTINCT hb.deviceId)', 'activeDevices')
      .addSelect('AVG(hb.cpuUsage)', 'avgCpu')
      .addSelect('AVG(hb.ramUsage)', 'avgRam')
      .addSelect('AVG(hb.temperature)', 'avgTemp')
      .where('hb.deviceId IN (:...deviceIds)', { deviceIds })
      .andWhere('hb.createdAt BETWEEN :from AND :to', { from, to })
      .groupBy(localDay)
      .orderBy('date', 'ASC')
      .getRawMany();

    const trendMap = new Map<string, any>();
    for (const r of rawTrend) {
      trendMap.set(r.date, {
        activeDevices: parseInt(r.activeDevices, 10),
        avgCpu: r.avgCpu ? Math.round(parseFloat(r.avgCpu) * 10) / 10 : 0,
        avgRam: r.avgRam ? Math.round(parseFloat(r.avgRam) * 10) / 10 : 0,
        avgTemp: r.avgTemp ? Math.round(parseFloat(r.avgTemp) * 10) / 10 : 0,
      });
    }

    // Build day-by-day continuous array
    const result = [];
    const current = new Date(from);
    const totalDevices = devices.length;

    while (current <= to) {
      const dateStr = toLocalDay(current);
      const entry = trendMap.get(dateStr);
      const onlineCount = entry ? entry.activeDevices : 0;
      const offlineCount = Math.max(0, totalDevices - onlineCount);
      const uptimeRate =
        totalDevices > 0
          ? Math.min(100, Math.round((onlineCount / totalDevices) * 1000) / 10)
          : 100;

      result.push({
        date: dateStr,
        uptimeRate,
        onlineCount,
        offlineCount,
        avgCpu: entry?.avgCpu || 0,
        avgRam: entry?.avgRam || 0,
        avgTemp: entry?.avgTemp || 0,
      });

      current.setDate(current.getDate() + 1);
    }

    return { message: 'Thành công', data: result };
  }

  async pagination(data: PaginationDto<DisplayAvailabilityFilterDto>) {
    const { skip = 0, take = 10, where = {} } = data;
    const { from, to } = this.parseDateRange(where);

    const qb = this.deviceRepo
      .createQueryBuilder('device')
      .leftJoinAndSelect('device.branch', 'branch')
      .leftJoinAndSelect('device.deviceGroup', 'group')
      .leftJoinAndSelect('device.screenResolutions', 'screenResolution')
      .where('device.isDeleted = :isDeleted', { isDeleted: false });

    if (where.branchId) {
      qb.andWhere('device.branchId = :branchId', { branchId: where.branchId });
    }
    if (where.groupId) {
      qb.andWhere('device.groupId = :groupId', { groupId: where.groupId });
    }
    if (where.status) {
      qb.andWhere('device.status = :status', { status: where.status });
    }
    if (where.search?.trim()) {
      const search = `%${where.search.trim()}%`;
      qb.andWhere('(device.name ILIKE :search OR device.deviceCode ILIKE :search)', {
        search,
      });
    }

    const [devices, total] = await qb
      .orderBy('device.status', 'ASC')
      .addOrderBy('device.lastPingAt', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();

    if (devices.length === 0) {
      return { message: 'Thành công', data: [], total: 0 };
    }

    const deviceIds = devices.map((d) => d.id);
    const rangeHours = Math.max(1, (to.getTime() - from.getTime()) / (1000 * 60 * 60));
    const expectedTotalHb = Math.max(1, rangeHours * 12);

    // Lấy thống kê heartbeats cho từng device trong danh sách trang hiện tại
    const stats = await this.heartbeatRepo
      .createQueryBuilder('hb')
      .select('hb.deviceId', 'deviceId')
      .addSelect('COUNT(hb.id)', 'count')
      .addSelect('AVG(hb.cpuUsage)', 'avgCpu')
      .addSelect('AVG(hb.ramUsage)', 'avgRam')
      .addSelect('AVG(hb.temperature)', 'avgTemp')
      .addSelect('MAX(hb.createdAt)', 'latestHbAt')
      .where('hb.deviceId IN (:...deviceIds)', { deviceIds })
      .andWhere('hb.createdAt BETWEEN :from AND :to', { from, to })
      .groupBy('hb.deviceId')
      .getRawMany();

    const statsMap = new Map<string, any>();
    for (const s of stats) {
      statsMap.set(s.deviceId, {
        count: parseInt(s.count, 10),
        avgCpu: s.avgCpu ? Math.round(parseFloat(s.avgCpu) * 10) / 10 : null,
        avgRam: s.avgRam ? Math.round(parseFloat(s.avgRam) * 10) / 10 : null,
        avgTemp: s.avgTemp ? Math.round(parseFloat(s.avgTemp) * 10) / 10 : null,
        latestHbAt: s.latestHbAt,
      });
    }

    const items = devices.map((d) => {
      const st = statsMap.get(d.id);
      const hbCount = st?.count || 0;
      let uptimeRate = 0;
      if (hbCount > 0) {
        uptimeRate = Math.min(100, Math.round((hbCount / expectedTotalHb) * 1000) / 10);
      } else if (d.status === EDeviceStatusEnum.ONLINE.code) {
        uptimeRate = 100;
      }

      const uptimeHours = Math.round((uptimeRate / 100) * rangeHours * 10) / 10;
      const downtimeHours = Math.round((rangeHours - uptimeHours) * 10) / 10;

      return {
        id: d.id,
        name: d.name,
        deviceCode: d.deviceCode,
        status: d.status,
        ipAddress: d.ipAddress,
        osType: d.osType,
        appVersion: d.appVersion,
        orientation: d.orientation,
        lastPingAt: d.lastPingAt,
        branch: d.branch ? { id: d.branch.id, name: d.branch.name } : null,
        deviceGroup: d.deviceGroup
          ? { id: d.deviceGroup.id, name: d.deviceGroup.name }
          : null,
        screenResolution: d.screenResolutions
          ? {
              id: d.screenResolutions.id,
              name: d.screenResolutions.label,
              width: d.screenResolutions.width,
              height: d.screenResolutions.height,
            }
          : null,
        uptimeRate,
        uptimeHours,
        downtimeHours,
        avgCpu: st?.avgCpu ?? null,
        avgRam: st?.avgRam ?? null,
        avgTemp: st?.avgTemp ?? null,
        totalHeartbeats: hbCount,
      };
    });

    return { message: 'Thành công', data: items, total };
  }

  async deviceTimeline(deviceId: string, filter: DeviceTimelineFilterDto) {
    const device = await this.deviceRepo.findOne({
      where: { id: deviceId, isDeleted: false },
      relations: { branch: true, deviceGroup: true },
    });

    if (!device) {
      throw new NotFoundException('Không tìm thấy thiết bị');
    }

    const now = new Date();
    const from = filter.fromDate
      ? new Date(filter.fromDate)
      : new Date(Date.now() - 24 * 60 * 60 * 1000); // Mặc định 24h gần nhất
    const to = filter.toDate ? new Date(filter.toDate) : now;

    // Lấy các mốc mới nhất, đủ cho một ngày với chu kỳ 5 phút
    const latest = await this.heartbeatRepo.find({
      where: {
        deviceId,
        createdAt: Between(from, to),
      },
      order: { createdAt: 'DESC' },
      take: 300,
    });
    const heartbeats = latest.reverse();

    return {
      message: 'Thành công',
      data: {
        device: {
          id: device.id,
          name: device.name,
          deviceCode: device.deviceCode,
          status: device.status,
          ipAddress: device.ipAddress,
          appVersion: device.appVersion,
          lastPingAt: device.lastPingAt,
          branchName: device.branch?.name,
          groupName: device.deviceGroup?.name,
        },
        heartbeats: heartbeats.map((hb) => ({
          id: hb.id,
          cpuUsage: hb.cpuUsage != null ? Number(hb.cpuUsage) : null,
          ramUsage: hb.ramUsage != null ? Number(hb.ramUsage) : null,
          temperature: hb.temperature != null ? Number(hb.temperature) : null,
          storageFreeMb: hb.storageFreeMb,
          networkType: hb.networkType,
          appVersion: hb.appVersion,
          createdAt: hb.createdAt,
        })),
      },
    };
  }
}
