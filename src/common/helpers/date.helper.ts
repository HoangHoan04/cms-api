import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

const getDayOfWeek = (day: number, locale: string = 'vi') => {
  const days = {
    vi: [
      'Chủ nhật',
      'Thứ hai',
      'Thứ ba',
      'Thứ tư',
      'Thứ năm',
      'Thứ sáu',
      'Thứ bảy',
    ],
    en: [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ],
  };
  return days[locale][day];
};

const getMonthOfYear = (month: number, locale: string = 'vi') => {
  const months = {
    vi: [
      'Tháng 1',
      'Tháng 2',
      'Tháng 3',
      'Tháng 4',
      'Tháng 5',
      'Tháng 6',
      'Tháng 7',
      'Tháng 8',
      'Tháng 9',
      'Tháng 10',
      'Tháng 11',
      'Tháng 12',
    ],
    en: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
  };
  return months[locale][month];
};

export const dateHelper = {
  getDayOfWeek,
  getMonthOfYear,
};

export function formatTime(
  time: Date | string,
  formatString: string = 'HH:mm',
): string {
  let hours: string, minutes: string, seconds: string;

  if (typeof time === 'string') {
    const parts = time.split('T').pop()?.split(':') || [];
    hours = (parts[0] ?? '0').padStart(2, '0');
    minutes = (parts[1] ?? '0').padStart(2, '0');
    seconds = (parts[2] ?? '0').padStart(2, '0');
  } else {
    hours = String(time.getHours()).padStart(2, '0');
    minutes = String(time.getMinutes()).padStart(2, '0');
    seconds = String(time.getSeconds()).padStart(2, '0');
  }

  return formatString
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

dayjs.extend(utc);
dayjs.extend(timezone);

export const formatTimeOnly = (date: string | Date) =>
  dayjs(date).tz('Asia/Ho_Chi_Minh').format('HH:mm');

/** Ngày theo giờ Việt Nam, dùng để gom số liệu báo cáo */
export const toLocalDay = (date: Date) =>
  dayjs(date).tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD');
