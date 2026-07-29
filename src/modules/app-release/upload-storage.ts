import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';
import { APP_RELEASE_DIR, sanitizeFileName } from './app-release.service';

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

export const appReleaseUploadOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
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
