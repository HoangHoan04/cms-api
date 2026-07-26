import { applyDecorators, SetMetadata, UseInterceptors } from '@nestjs/common';
import { CacheInvalidateInterceptor } from '~/system/interceptors';
export const DEF_INVALIDATE_CACHE_KEY = 'DEF_INVALIDATE_CACHE_KEY';

export const DefInvalidateCache = (controllers: string[] = []) =>
  applyDecorators(
    SetMetadata(DEF_INVALIDATE_CACHE_KEY, controllers),
    UseInterceptors(CacheInvalidateInterceptor),
  );
