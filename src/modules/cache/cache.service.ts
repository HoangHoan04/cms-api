import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Cache } from 'cache-manager';

require('dotenv').config();

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) { }

  async setCacheKey(key: string, value: string): Promise<void> {
    await this.cacheManager.set(key, value);
  }

  async getCacheKey(key: string): Promise<string | undefined> {
    return await this.cacheManager.get<string>(key);
  }

  async deleteCacheKey(key: string): Promise<void> {
    await this.cacheManager.del(key);
  }

  async resetCache(): Promise<void> {
    const store: any =
      (this.cacheManager as any).stores?.[0] || this.cacheManager;
    if (typeof store.reset === 'function') {
      await store.reset();
    } else if (typeof (this.cacheManager as any).clear === 'function') {
      await (this.cacheManager as any).clear();
    }
  }

  private getStore(): any {
    return (this.cacheManager as any).stores?.[0] || this.cacheManager;
  }

  async cacheStore(): Promise<string[]> {
    const store = this.getStore();
    if (typeof store.keys !== 'function') return [];
    return await store.keys();
  }

  async getByPrefix(prefix: string): Promise<string[]> {
    const store = this.getStore();
    if (typeof store.keys !== 'function') return [];
    return await store.keys(`${prefix}*`);
  }

  async clearByPrefix(): Promise<void> {
    const store = this.getStore();
    if (typeof store.keys !== 'function') return;

    const keys: string[] = await store.keys(
      `${process.env.TYPEORM_DATABASE}*`,
    );
    await Promise.all(keys.map((key) => this.cacheManager.del(key)));
  }

  async clearByControllerName(controllerName: string): Promise<any> {
    const store = this.getStore();
    if (typeof store.keys !== 'function') return { isSuccess: false };

    const keys: string[] = await store.keys(
      `${process.env.TYPEORM_DATABASE}*`,
    );
    const controllerKeys = keys.filter((key) =>
      key.includes(`/${controllerName}`),
    );
    await Promise.all(controllerKeys.map((key) => this.cacheManager.del(key)));
    return { isSuccess: true };
  }
}
