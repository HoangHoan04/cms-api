export interface YoutubeAudioInfo {
  id: string;
  title: string;
  author: string;
  durationSeconds: number;
  durationText: string;
  thumbnail?: string;
  youtubeUrl: string;
}

export interface YoutubeAudioResult {
  info: YoutubeAudioInfo;
  stream?: NodeJS.ReadableStream;
  directUrl?: string;
  filePath?: string;
  mimeType?: string;
  fileSize?: number;
  checksum?: string;
}

export interface DownloadOptions {
  outputPath?: string;
  format?: string;
  mode?: 'video' | 'audio';
  quality?: '720p' | '1080p' | 'best';
  maxDurationSeconds?: number;
}

export interface IYoutubeAudioProvider {
  name: string;
  getInfo(url: string): Promise<YoutubeAudioInfo>;
  downloadAudio(
    url: string,
    options?: DownloadOptions,
  ): Promise<YoutubeAudioResult>;
  downloadVideo?(
    url: string,
    options?: DownloadOptions,
  ): Promise<YoutubeAudioResult>;
}
