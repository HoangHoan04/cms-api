import { Injectable } from '@nestjs/common';
import { Between, FindOptionsWhere } from 'typeorm';
import { toLocalDay } from '~/common/helpers';
import { PaginationDto } from '~/dto';
import { ProofOfPlayEntity } from '~/entities';
import { ProofOfPlayRepository } from '~/repositories';
import { ProofOfPlayFilterDto } from './proof-of-play.dto';

@Injectable()
export class ProofOfPlayService {
  constructor(private readonly repo: ProofOfPlayRepository) {}

  private buildWhere(
    where: ProofOfPlayFilterDto,
  ): FindOptionsWhere<ProofOfPlayEntity> {
    const cond: FindOptionsWhere<ProofOfPlayEntity> = {};
    if (where.deviceId) cond.deviceId = where.deviceId;
    if (where.mediaId) cond.mediaId = where.mediaId;
    if (where.playlistId) cond.playlistId = where.playlistId;
    if (where.status) cond.status = where.status;
    if (where.fromDate || where.toDate) {
      const from = where.fromDate ? new Date(where.fromDate) : new Date(0);
      const to = where.toDate ? new Date(where.toDate) : new Date();
      if (where.toDate) {
        to.setHours(23, 59, 59, 999);
      }
      cond.playedAt = Between(from, to);
    }
    return cond;
  }

  async pagination(data: PaginationDto<ProofOfPlayFilterDto>) {
    const { skip = 0, take = 10, where = {} } = data;

    const whereCond = this.buildWhere(where);

    const [items, total] = await this.repo.findAndCount({
      where: whereCond,
      skip,
      take,
      order: { playedAt: 'DESC' },
      relations: { device: true, media: true, playlist: true },
    });

    const mapped = items.map((item) => ({
      id: item.id,
      deviceId: item.deviceId,
      mediaId: item.mediaId,
      playlistId: item.playlistId,
      playedAt: item.playedAt,
      durationServed: item.durationServed,
      status: item.status,
      createdAt: item.createdAt,
      device: item.device
        ? {
            id: item.device.id,
            name: item.device.name,
            deviceCode: item.device.deviceCode,
          }
        : null,
      media: item.media
        ? {
            id: item.media.id,
            name: item.media.name,
            fileType: item.media.fileType,
            fileSize: item.media.fileSize,
            duration: item.media.duration,
          }
        : null,
      playlist: item.playlist
        ? { id: item.playlist.id, name: item.playlist.name }
        : null,
    }));

    return { message: 'Thành công', data: mapped, total };
  }

  async kpiStats(where: ProofOfPlayFilterDto) {
    const cond = this.buildWhere(where);
    const allItems = await this.repo.find({ where: cond });

    const totalPlays = allItems.length;
    const totalDurationServedSec = allItems.reduce(
      (acc, item) => acc + (item.durationServed || 0),
      0,
    );
    const uniqueDevices = new Set(allItems.map((i) => i.deviceId));
    const totalDevices = uniqueDevices.size;
    const successCount = allItems.filter((i) => i.status === 'SUCCESS').length;
    const successRate =
      totalPlays > 0 ? Math.round((successCount / totalPlays) * 1000) / 10 : 0;

    return {
      message: 'Thành công',
      data: {
        totalPlays,
        totalDurationServedSec,
        totalDevices,
        successRate,
      },
    };
  }

  async dailyTrend(where: ProofOfPlayFilterDto) {
    const cond = this.buildWhere(where);
    const allItems = await this.repo.find({
      where: cond,
      select: { playedAt: true },
      order: { playedAt: 'ASC' },
    });

    const countByDate = new Map<string, number>();
    for (const item of allItems) {
      const dateKey = toLocalDay(item.playedAt);
      countByDate.set(dateKey, (countByDate.get(dateKey) || 0) + 1);
    }

    const trend = Array.from(countByDate.entries()).map(([date, count]) => ({
      date,
      count,
    }));

    return { message: 'Thành công', data: trend };
  }
}
