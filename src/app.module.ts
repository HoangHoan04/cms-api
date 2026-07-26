import { CacheModule } from '@nestjs/cache-manager';
import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { redisStore } from 'cache-manager-redis-yet';
import { AppController } from './app.controller';
import { CustomThrottlerGuard } from './common/guards';
import * as allModules from './modules';
import {
  DuplicateRequestInterceptor,
  TrimInterceptor,
} from './system/interceptors';
import { ContextMiddleware, LoggerMiddleware } from './system/middlewares';

require('dotenv').config();

const globalModules: any[] = [
  CacheModule.registerAsync({
    isGlobal: true,
    useFactory: async () => ({
      store: await redisStore({
        socket: {
          host:
            process.env.REDIS_HOST ||
            'redis-19331.c295.ap-southeast-1-1.ec2.redns.redis-cloud.com',
          port: Number(process.env.REDIS_PORT) || 19331,
          reconnectStrategy: (retries) => {
            console.log(`Redis reconnect #${retries}`);
            return Math.min(retries * 1000, 5000);
          },
        },
        password:
          process.env.REDIS_PASSWORD || 'P6dgfhjnGfNKSHsUjSsBwUudWz1oHVWw',
      }),
      max: 1000,
    }),
  }),

  ThrottlerModule.forRoot([
    {
      name: 'short',
      ttl: 1000,
      limit: +process.env.LIMIT_RQ_PER_SECOND_PER_IP || 10,
    },
    {
      name: 'long',
      ttl: 60000,
      limit: +process.env.LIMIT_RQ_PER_MINUTE_PER_IP || 100,
    },
  ]),
];

const modules = Object.values(allModules) as any[];

@Module({
  imports: [...globalModules, ...modules, ScheduleModule.forRoot()],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TrimInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: DuplicateRequestInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ContextMiddleware, LoggerMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
