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
    case ETargetTypeEnum.ALL.code:
      return true;
    default:
      return false;
  }
}

/**
 * Normalize weekday tokens from admin (`T2`…`T7`, `TCN`/`CN`) or numeric `1`…`7`
 * into ISO weekday numbers (Mon=1 … Sun=7).
 */
export function normalizeWeekdayToken(token: string): string | null {
  const raw = token.trim().toUpperCase();
  if (!raw) return null;

  if (/^[1-7]$/.test(raw)) return raw;

  const map: Record<string, string> = {
    T2: '1',
    MON: '1',
    THU2: '1',
    T3: '2',
    TUE: '2',
    THU3: '2',
    T4: '3',
    WED: '3',
    THU4: '3',
    T5: '4',
    THU: '4',
    THU5: '4',
    T6: '5',
    FRI: '5',
    THU6: '5',
    T7: '6',
    SAT: '6',
    THU7: '6',
    TCN: '7',
    CN: '7',
    SUN: '7',
    T8: '7',
  };

  return map[raw] ?? null;
}

export function parseRecurrenceDaysOfWeek(value?: string | null): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((d) => normalizeWeekdayToken(d))
    .filter((d): d is string => !!d);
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

/** Next local instant when the current timeslot ends (or null if all-day). */
export function getTimeSlotEndAt(
  now: Date,
  startTime: string | Date,
  endTime: string | Date,
  tz: string,
): Date | null {
  const nowTz = dayjs(now).tz(tz);
  const start = dayjs(startTime).tz(tz).format('HH:mm:ss');
  const end = dayjs(endTime).tz(tz).format('HH:mm:ss');
  const [eh, em, es] = end.split(':').map(Number);

  let endAt = nowTz.hour(eh).minute(em).second(es || 0).millisecond(0);

  if (start <= end) {
    if (nowTz.isAfter(endAt)) return null;
    return endAt.toDate();
  }

  // Overnight slot: if currently after start, end is tomorrow; if before end, end is today
  const current = nowTz.format('HH:mm:ss');
  if (current >= start) {
    endAt = endAt.add(1, 'day');
  }
  return endAt.toDate();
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
    const dayOfWeek = String(jsDay === 0 ? 7 : jsDay);
    const days = parseRecurrenceDaysOfWeek(target.recurrenceDaysOfWeek);

    return days.length === 0 || days.includes(dayOfWeek);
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

/** Whether two HH:mm:ss windows overlap (supports overnight). */
export function timeWindowsOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  const toMin = (t: string) => {
    const [h, m, s] = t.split(':').map(Number);
    return h * 60 + (m || 0) + (s || 0) / 60;
  };

  const expand = (start: string, end: string): Array<[number, number]> => {
    const s = toMin(start);
    const e = toMin(end);
    if (s <= e) return [[s, e]];
    return [
      [s, 24 * 60],
      [0, e],
    ];
  };

  const aRanges = expand(aStart, aEnd);
  const bRanges = expand(bStart, bEnd);
  for (const [as, ae] of aRanges) {
    for (const [bs, be] of bRanges) {
      if (as < be && bs < ae) return true;
    }
  }
  return false;
}
