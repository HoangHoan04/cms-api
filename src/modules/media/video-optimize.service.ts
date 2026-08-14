import { Injectable, Logger } from '@nestjs/common';
import { spawn } from 'child_process';
import { createHash } from 'crypto';
import { mkdtemp, readFile, rm, writeFile } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { MediaEntity } from '~/entities';
import { MediaRepository } from '~/repositories';
import { UploadFileService } from '../upload-file/upload-file.service';

@Injectable()
export class VideoOptimizeService {
  private readonly logger = new Logger(VideoOptimizeService.name);

  constructor(
    private readonly mediaRepo: MediaRepository,
    private readonly uploadFileService: UploadFileService,
  ) {}

  async maybeOptimize(media: MediaEntity): Promise<void> {
    if (media.fileType !== 'VIDEO' || !media.fileUrl) return;
    if (!(await this.hasBinary('ffmpeg'))) {
      this.logger.log('ffmpeg không có trên PATH — bỏ qua transcode');
      return;
    }

    const dir = await mkdtemp(join(tmpdir(), 'cms-video-'));
    const inputPath = join(dir, 'input.bin');
    const outputPath = join(dir, 'output.mp4');

    try {
      const response = await fetch(media.fileUrl);
      if (!response.ok) {
        throw new Error(`Tải gốc thất bại HTTP ${response.status}`);
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      await writeFile(inputPath, buffer);

      await this.runFfmpeg(inputPath, outputPath);
      const playable = await readFile(outputPath);
      if (playable.length <= 0) throw new Error('File transcode rỗng');

      const uploaded = await this.uploadFileService.uploadSingle({
        buffer: playable,
        originalname: `${media.id}.mp4`,
        mimetype: 'video/mp4',
        size: playable.length,
      } as Express.Multer.File);

      const checksum = createHash('sha256').update(playable).digest('hex');
      await this.mediaRepo.update(
        { id: media.id },
        {
          fileUrl: uploaded.fileUrl,
          fileSize: playable.length,
          checksum,
          updatedAt: new Date(),
        },
      );
      this.logger.log(
        `Đã transcode media ${media.id} → ${uploaded.fileUrl} (${playable.length} bytes)`,
      );
    } catch (err) {
      this.logger.warn(
        `Transcode ${media.id} thất bại: ${(err as Error).message}`,
      );
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  private hasBinary(name: string): Promise<boolean> {
    return new Promise((resolve) => {
      const child = spawn(name, ['-version']);
      child.on('error', () => resolve(false));
      child.on('exit', (code) => resolve(code === 0));
    });
  }

  private runFfmpeg(input: string, output: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const args = [
        '-y',
        '-i',
        input,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-profile:v',
        'high',
        '-level',
        '4.1',
        '-pix_fmt',
        'yuv420p',
        '-vf',
        "scale='min(1920,iw)':'min(1080,ih)':force_original_aspect_ratio=decrease",
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-ac',
        '2',
        '-ar',
        '48000',
        '-movflags',
        '+faststart',
        '-g',
        '50',
        output,
      ];
      const child = spawn('ffmpeg', args, { windowsHide: true });
      let stderr = '';
      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString();
      });
      child.on('error', reject);
      child.on('exit', (code) => {
        if (code === 0) resolve();
        else reject(new Error(stderr.slice(-400) || `ffmpeg exit ${code}`));
      });
    });
  }
}
