import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';
import { APP_RELEASE_DIR, sanitizeFileName } from './app-release.service';

/** 1GB — đủ cho mọi bộ cài Electron/APK mà vẫn chặn upload nhầm file khổng lồ. */
const MAX_RELEASE_SIZE = 1024 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  '.exe',
  '.apk',
  '.appimage',
  '.deb',
  '.zip',
  '.msi',
  '.rpm',
];

/**
 * Bộ cài nặng hàng trăm MB nên phải ghi thẳng ra đĩa; giữ trong RAM như
 * UploadFileService sẽ thổi bay tiến trình Node.
 */
export const appReleaseUploadOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      // Mỗi lần upload một thư mục riêng để hai bản cùng tên không đè nhau
      const dir = path.join(APP_RELEASE_DIR, randomUUID());
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (_req, file, cb) => cb(null, sanitizeFileName(file.originalname)),
  }),
  limits: { fileSize: MAX_RELEASE_SIZE },
  fileFilter: (
    _req: any,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      cb(
        new BadRequestException(
          `Định dạng ${ext || 'không xác định'} không được phép cho bản cài đặt`,
        ),
        false,
      );
      return;
    }
    cb(null, true);
  },
};
