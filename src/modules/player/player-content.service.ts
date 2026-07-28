import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  DeviceRepository,
  EmergencyBroadcastRepository,
  LayoutRepository,
  PlaylistItemRepository,
  PlaylistRepository,
  PlaylistTargetRepository,
  ProofOfPlayRepository,
} from '~/repositories';

@Injectable()
export class PlayerContentService {
  constructor(
    private readonly deviceRepo: DeviceRepository,
    private readonly playlistTargetRepo: PlaylistTargetRepository,
    private readonly playlistRepo: PlaylistRepository,
    private readonly playlistItemRepo: PlaylistItemRepository,
    private readonly layoutRepo: LayoutRepository,
    private readonly emergencyRepo: EmergencyBroadcastRepository,
    private readonly popRepo: ProofOfPlayRepository,
  ) {}

  private getCurrentDayOfWeek(): number {
    const jsDay = new Date().getDay();
    return jsDay === 0 ? 7 : jsDay;
  }

  private formatTime(date: Date): string {
    return date.toTimeString().substring(0, 8);
  }

  private formatDate(date: Date): string {
    return date.toISOString().substring(0, 10);
  }

  async resolveContent(deviceId: string) {
    const device = await this.deviceRepo.findOne({
      where: { id: deviceId },
      relations: { branch: true, deviceGroup: true },
    });
    if (!device) throw new NotFoundException('Thiết bị không tồn tại');

    const now = new Date();
    const todayStr = this.formatDate(now);
    const timeStr = this.formatTime(now);
    const dayOfWeek = this.getCurrentDayOfWeek().toString();

    const emergencyIds: string[] = [deviceId];
    if (device.branchId) emergencyIds.push(device.branchId);
    if (device.groupId) emergencyIds.push(device.groupId);

    const emergency = await this.emergencyRepo.findOne({
      where: [
        { deviceId, isActive: true, isDeleted: false },
        { branchId: device.branchId, isActive: true, isDeleted: false },
        { deviceGroupId: device.groupId, isActive: true, isDeleted: false },
      ],
      relations: { media: true },
      order: { startsAt: 'DESC' },
    });

    if (emergency && emergency.startsAt <= now && emergency.expiresAt > now) {
      return { type: 'EMERGENCY', emergency };
    }

    const targets = await this.playlistTargetRepo.find({
      where: [
        { deviceId, isActive: true },
        { branchId: device.branchId, isActive: true },
        { deviceGroupId: device.groupId, isActive: true },
      ],
      relations: { playlist: true },
      order: { priority: 'DESC' },
    });

    const matchedTarget = targets.find((t) => {
      if (!t.playlist || t.playlist.approvalStatus !== 'APPROVED') return false;
      if (t.playlist.isDeleted) return false;

      const startDateStr = this.formatDate(t.startDate);
      const endDateStr = this.formatDate(t.endDate);
      if (todayStr < startDateStr || todayStr > endDateStr) return false;
      if (timeStr < t.timeSlot.startTime || timeStr > t.timeSlot.endTime)
        return false;

      const days = t.recurrenceDaysOfWeek?.split(',') || [];
      if (!days.includes(dayOfWeek)) return false;

      return true;
    });

    if (matchedTarget) {
      const playlist = await this.playlistRepo.findOne({
        where: { id: matchedTarget.playlistId },
      });

      const layout = await this.layoutRepo.findOne({
        where: { id: playlist.layoutId },
      });

      const items = await this.playlistItemRepo.find({
        where: { playlistId: playlist.id },
        relations: { media: true },
        order: { zoneId: 'ASC', sortOrder: 'ASC' },
      });

      return {
        type: 'PLAYLIST',
        layout,
        playlist: {
          ...playlist,
          items,
        },
      };
    }

    return { type: 'NONE' };
  }

  async reportProofOfPlay(
    deviceId: string,
    dto: {
      playlistId: string;
      mediaId: string;
      playedAt: string;
      durationServed: number;
      status: string;
    },
  ) {
    const record = this.popRepo.create({
      id: uuidv4(),
      deviceId,
      playlistId: dto.playlistId,
      mediaId: dto.mediaId,
      playedAt: new Date(dto.playedAt),
      durationServed: dto.durationServed,
      status: dto.status,
      createdAt: new Date(),
    });

    await this.popRepo.save(record);
    return { message: 'Ghi nhận thành công' };
  }
}
