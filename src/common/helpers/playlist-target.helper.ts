import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import {
  EApprovalStatusEnum,
  ERecurrenceTypeEnum,
  ETargetTypeEnum,
} from '~/common/enums';
import { PlaylistTargetEntity } from '~/entities';

dayjs.extend(utc);
dayjs.extend(timezone);

export function getDeviceTimezone(
  branchTimezone?: string,
  deviceTimezone?: string,
): string {
  return deviceTimezone || branchTimezone || 'Asia/Ho_Chi_Minh';
}

export interface ScheduleTargetRef {
  targetType: string;
  deviceId?: string;
  branchId?: string;
  deviceGroupId?: string;
}

export function targetMatchesDevice(
  target: ScheduleTargetRef,
  device: { id: string; branchId?: string; groupId?: string },
): boolean {
  switch (target.targetType) {
    case ETargetTypeEnum.DEVICE.code:
      return target.deviceId === device.id;
    case ETargetTypeEnum.BRANCH.code:
      return !!device.branchId && target.branchId === device.branchId;
    case ETargetTypeEnum.DEVICE_GROUP.code:
      return !!device.groupId && target.deviceGroupId === device.groupId;
    default:
      return false;
  }
}

function isTimeWithinSlot(
  now: dayjs.Dayjs,
  startTime: string | Date,
  endTime: string | Date,
  tz: string,
): boolean {
  const current = now.format('HH:mm:ss');
  const start = dayjs(startTime).tz(tz).format('HH:mm:ss');
  const end = dayjs(endTime).tz(tz).format('HH:mm:ss');

  if (start <= end) {
    return current >= start && current <= end;
  }

  return current >= start || current <= end;
}

function isDateRangeActive(
  target: PlaylistTargetEntity,
  now: dayjs.Dayjs,
  tz: string,
): boolean {
  const start = dayjs(target.startDate).tz(tz).startOf('day');
  const end = dayjs(target.endDate).tz(tz).endOf('day');
  const localNow = now.tz(tz);

  return (
    (localNow.isAfter(start) || localNow.isSame(start)) &&
    (localNow.isBefore(end) || localNow.isSame(end))
  );
}

function isRecurrenceMatch(
  target: PlaylistTargetEntity,
  now: dayjs.Dayjs,
  tz: string,
): boolean {
  const recurrenceType =
    target.recurrenceType || ERecurrenceTypeEnum.NONE.code;
  const localNow = now.tz(tz);

  if (recurrenceType === ERecurrenceTypeEnum.ALWAYS.code) return true;

  if (
    recurrenceType === ERecurrenceTypeEnum.NONE.code ||
    recurrenceType === ERecurrenceTypeEnum.DAILY.code
  ) {
    return true;
  }

  if (recurrenceType === ERecurrenceTypeEnum.WEEKLY.code) {
    const jsDay = localNow.day();
    const dayOfWeek = jsDay === 0 ? 7 : jsDay;
    const days = (target.recurrenceDaysOfWeek || '')
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    return days.length === 0 || days.includes(String(dayOfWeek));
  }

  if (recurrenceType === ERecurrenceTypeEnum.MONTHLY.code) {
    const interval = target.recurrenceInterval || 1;
    const start = dayjs(target.startDate).tz(tz);
    const monthsDiff = localNow.diff(start, 'month');

    return (
      monthsDiff >= 0 &&
      monthsDiff % interval === 0 &&
      localNow.date() === start.date()
    );
  }

  return true;
}

export function isPlaylistTargetActive(
  target: PlaylistTargetEntity,
  now: Date = new Date(),
  tz: string = 'Asia/Ho_Chi_Minh',
): boolean {
  if (!target.isActive || target.isDeleted) return false;
  if (!target.playlist || target.playlist.isDeleted) return false;
  if (target.playlist.approvalStatus !== EApprovalStatusEnum.APPROVED.code) {
    return false;
  }

  const nowTz = dayjs(now).tz(tz);

  if (!isDateRangeActive(target, nowTz, tz)) return false;

  if (target.recurrenceEndDate) {
    const recurrenceEnd = dayjs(target.recurrenceEndDate).tz(tz).endOf('day');
    if (nowTz.isAfter(recurrenceEnd)) return false;
  }

  if (!isRecurrenceMatch(target, nowTz, tz)) return false;

  if (target.timeSlot) {
    if (target.timeSlot.isDeleted) return false;

    if (
      !isTimeWithinSlot(
        nowTz,
        target.timeSlot.startTime,
        target.timeSlot.endTime,
        tz,
      )
    ) {
      return false;
    }

    const exceptions = target.timeSlot.exceptions;
    if (Array.isArray(exceptions)) {
      const today = nowTz.format('YYYY-MM-DD');
      if (exceptions.includes(today)) return false;
    }
  }

  return true;
}
