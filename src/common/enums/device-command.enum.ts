export const ECommandTypeEnum = {
  REBOOT: {
    code: 'REBOOT',
    name: 'Khởi động lại',
    color: '#00FF00',
  },
  SCREENSHOT: {
    code: 'SCREENSHOT',
    name: 'Chụp màn hình',
    color: '#0000FF',
  },
  CLEAR_CACHE: {
    code: 'CLEAR_CACHE',
    name: 'Xóa bộ nhớ đệm',
    color: '#FFFF00',
  },
  UPDATE_APP: {
    code: 'UPDATE_APP',
    name: 'Cập nhật ứng dụng',
    color: '#00FFFF',
  },
  VOLUME_SET: {
    code: 'VOLUME_SET',
    name: 'Đặt âm lượng',
    color: '#FF00FF',
  },
  POWER_ON: {
    code: 'POWER_ON',
    name: 'Bật nguồn',
    color: '#008000',
  },
  POWER_OFF: {
    code: 'POWER_OFF',
    name: 'Tắt nguồn',
    color: '#808080',
  },
  SYNC_NOW: {
    code: 'SYNC_NOW',
    name: 'Đồng bộ ngay',
    color: '#FFA500',
  },
};

export const ECommandStatusEnum = {
  PENDING: {
    code: 'PENDING',
    name: 'Chờ xử lý',
    color: '#FFFF00',
  },
  SENT: {
    code: 'SENT',
    name: 'Đã gửi',
    color: '#00FF00',
  },
  ACKED: {
    code: 'ACKED',
    name: 'Đã xác nhận',
    color: '#0000FF',
  },
  FAILED: {
    code: 'FAILED',
    name: 'Thất bại',
    color: '#FF0000',
  },
};
