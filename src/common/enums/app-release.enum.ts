export const EAppPlatformEnum = {
  WINDOWS: {
    code: 'WINDOWS',
    name: 'Windows',
    color: '#0078D4',
  },
  LINUX: {
    code: 'LINUX',
    name: 'Linux',
    color: '#E95420',
  },
  ANDROID: {
    code: 'ANDROID',
    name: 'Android',
    color: '#3DDC84',
  },
};

export const EAppArchEnum = {
  X64: {
    code: 'x64',
    name: '64-bit (x86_64)',
    color: '#1976D2',
  },
  ARM64: {
    code: 'arm64',
    name: 'ARM 64-bit',
    color: '#7B1FA2',
  },
  ARMEABI_V7A: {
    code: 'armeabi-v7a',
    name: 'ARM 32-bit',
    color: '#00796B',
  },
  UNIVERSAL: {
    code: 'universal',
    name: 'Đa kiến trúc',
    color: '#616161',
  },
};

/** Tên thư mục trên URL cập nhật, tương ứng từng nền tảng. */
export const APP_PLATFORM_SLUG: Record<string, string> = {
  windows: EAppPlatformEnum.WINDOWS.code,
  win: EAppPlatformEnum.WINDOWS.code,
  win32: EAppPlatformEnum.WINDOWS.code,
  linux: EAppPlatformEnum.LINUX.code,
  android: EAppPlatformEnum.ANDROID.code,
};
