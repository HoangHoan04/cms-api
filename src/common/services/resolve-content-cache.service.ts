import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cache } from 'cache-manager';

export const RESOLVE_CONTENT_CACHE_TTL_MS = 90_000;

@Injectable()
export class ResolveContentCacheService {
  private readonly logger = new Logger(ResolveContentCacheService.name);

  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  key(deviceId: string): string {
    return `resolve-content:${deviceId}`;
  }

  async get<T = unknown>(deviceId: string): Promise<T | null> {
    try {
      const value = await this.cache.get<T>(this.key(deviceId));
      return value ?? null;
    } catch (err) {
      this.logger.warn(
        `Redis get resolve-content failed: ${(err as Error).message}`,
      );
      return null;
    }
  }

  async set(
    deviceId: string,
    value: unknown,
    ttlMs = RESOLVE_CONTENT_CACHE_TTL_MS,
  ) {
    try {
      await this.cache.set(this.key(deviceId), value, ttlMs);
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
