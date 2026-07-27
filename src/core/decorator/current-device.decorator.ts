import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { DeviceEntity } from '~/entities';

export const CurrentDevice = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const device = request.user as DeviceEntity;
    if (!device) return null;
    return data ? (device as any)[data] : device;
  },
);
