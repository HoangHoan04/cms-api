import { Injectable, NotFoundException } from '@nestjs/common';
import { FindOptionsWhere } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import {
  getDeviceTimezone,
  isPlaylistTargetActive,
  targetMatchesDevice,
} from '~/common/helpers/playlist-target.helper';
import {
  DeviceRepository,
  EmergencyBroadcastRepository,
  PlaylistTargetRepository,
  ProofOfPlayRepository,
} from '~/repositories';
import { EmergencyBroadcastEntity, PlaylistTargetEntity } from '~/entities';

@Injectable()
export class PlayerContentService {
  constructor(
    private readonly deviceRepo: DeviceRepository,
    private readonly playlistTargetRepo: PlaylistTargetRepository,
    private readonly emergencyRepo: EmergencyBroadcastRepository,
    private readonly popRepo: ProofOfPlayRepository,
  ) {}

  async resolveContent(deviceId: string) {
    const device = await this.deviceRepo.findOne({
      where: { id: deviceId },
      relations: { branch: true, deviceGroup: true },
    });
    if (!device) throw new NotFoundException('Thiết bị không tồn tại');

    const timezone = getDeviceTimezone(device.branch?.timezone, device.timezone);
    const now = new Date();

    const emergencyWhere: FindOptionsWhere<EmergencyBroadcastEntity>[] = [
      { deviceId, isActive: true, isDeleted: false },
    ];
    if (device.branchId) {
      emergencyWhere.push({
        branchId: device.branchId,
        isActive: true,
        isDeleted: false,
      });
    }
    if (device.groupId) {
      emergencyWhere.push({
        deviceGroupId: device.groupId,
        isActive: true,
        isDeleted: false,
      });
    }

    const emergencies = await this.emergencyRepo.find({
      where: emergencyWhere,
      relations: { media: true },
      order: { startsAt: 'DESC' },
    });

    const activeEmergency = emergencies.find(
      (e) =>
        e.startsAt <= now &&
        e.expiresAt > now &&
        targetMatchesDevice(e, device),
    );

    if (activeEmergency) {
      return { type: 'EMERGENCY', emergency: activeEmergency };
    }

    const targetWhere: FindOptionsWhere<PlaylistTargetEntity>[] = [
      { deviceId, isActive: true, isDeleted: false },
    ];
    if (device.branchId) {
      targetWhere.push({
        branchId: device.branchId,
        isActive: true,
        isDeleted: false,
      });
    }
    if (device.groupId) {
      targetWhere.push({
        deviceGroupId: device.groupId,
        isActive: true,
        isDeleted: false,
      });
    }

    const targets = await this.playlistTargetRepo.find({
      where: targetWhere,
      relations: {
        timeSlot: true,
        playlist: {
          layout: true,
          playlistItems: { media: true },
        },
      },
    });

    const matchedTarget = targets
      .filter(
        (t) =>
          targetMatchesDevice(t, device) &&
          isPlaylistTargetActive(t, now, timezone),
      )
      .sort(
        (a, b) =>
          a.priority - b.priority ||
          a.createdAt.getTime() - b.createdAt.getTime(),
      )[0];

    if (!matchedTarget?.playlist) {
      return { type: 'NONE' };
    }

    const playlist = matchedTarget.playlist;
    const items = (playlist.playlistItems || [])
      .filter((item) => !item.isDeleted && item.media && !item.media.isDeleted)
      .sort(
        (a, b) => a.zoneId.localeCompare(b.zoneId) || a.sortOrder - b.sortOrder,
      );

    return {
      type: 'PLAYLIST',
      layout: playlist.layout || null,
      playlist: {
        id: playlist.id,
        layoutId: playlist.layoutId,
        name: playlist.name,
        approvalStatus: playlist.approvalStatus,
        items,
      },
    };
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
