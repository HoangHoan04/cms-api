import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { createHash } from 'crypto';
import { Cache } from 'cache-manager';

export const RESOLVE_CONTENT_CACHE_TTL_MS = 90_000;

export interface BoxedResolveContent {
  etag: string;
  value: unknown;
}

@Injectable()
export class ResolveContentCacheService {
  private readonly logger = new Logger(ResolveContentCacheService.name);

  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  key(deviceId: string): string {
    return `resolve-content:${deviceId}`;
  }

  box(value: unknown): BoxedResolveContent {
    const payload = JSON.stringify(
      (value as { data?: unknown })?.data ?? value,
    );
    const etag = `"${createHash('sha1').update(payload).digest('hex')}"`;
    return { etag, value };
  }

  async getBoxed(deviceId: string): Promise<BoxedResolveContent | null> {
    try {
      const raw = await this.cache.get<unknown>(this.key(deviceId));
      if (!raw) return null;
      if (
        typeof raw === 'object' &&
        raw &&
        'etag' in raw &&
        'value' in raw &&
        typeof (raw as BoxedResolveContent).etag === 'string'
      ) {
        return raw as BoxedResolveContent;
      }
      return this.box(raw);
    } catch (err) {
      this.logger.warn(
        `Redis get resolve-content failed: ${(err as Error).message}`,
      );
      return null;
    }
  }

  async get<T = unknown>(deviceId: string): Promise<T | null> {
    const boxed = await this.getBoxed(deviceId);
    return (boxed?.value as T) ?? null;
  }

  async set(
    deviceId: string,
    value: unknown,
    ttlMs = RESOLVE_CONTENT_CACHE_TTL_MS,
  ) {
    try {
      const boxed =
        typeof value === 'object' &&
        value &&
        'etag' in (value as object) &&
        'value' in (value as object)
          ? (value as BoxedResolveContent)
          : this.box(value);
      await this.cache.set(this.key(deviceId), boxed, ttlMs);
    } catch (err) {
      this.logger.warn(
        `Redis set resolve-content failed: ${(err as Error).message}`,
      );
    }
  }

  async invalidateDevice(deviceId: string) {
    try {
      await this.cache.del(this.key(deviceId));
    } catch (err) {
      this.logger.warn(
        `Redis del resolve-content failed: ${(err as Error).message}`,
      );
    }
  }

  async invalidateDevices(deviceIds: string[]) {
    const unique = [...new Set(deviceIds.filter(Boolean))];
    await Promise.all(unique.map((id) => this.invalidateDevice(id)));
  }
}
