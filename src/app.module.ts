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
import { ConfigModule } from '@nestjs/config';
import {
  DuplicateRequestInterceptor,
  TrimInterceptor,
} from './system/interceptors';
import { ContextMiddleware, LoggerMiddleware } from './system/middlewares';

require('dotenv').config();

const globalModules: any[] = [
  ConfigModule.forRoot({ isGlobal: true }),
  CacheModule.registerAsync({
    isGlobal: true,
    useFactory: async () => ({
      store: await redisStore({
        socket: {
          host: process.env.REDIS_HOST,
          port: Number(process.env.REDIS_PORT),
          reconnectStrategy: (retries) => {
            return Math.min(retries * 1000, 5000);
          },
        },
        password: process.env.REDIS_PASSWORD,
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
