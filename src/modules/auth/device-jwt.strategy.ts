import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { configEnv } from '~/config/env';
import { DeviceRepository } from '~/repositories';
import { EDeviceStatusEnum } from '~/common/enums';

const { JWT_SECRET, JWT_DEVICE_SECRET } = configEnv();

@Injectable()
export class DeviceJwtStrategy extends PassportStrategy(
  Strategy,
  'device-jwt',
) {
  constructor(private readonly deviceRepository: DeviceRepository) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: JWT_DEVICE_SECRET || `${JWT_SECRET}_device`,
    });
  }

  async validate(payload: any) {
    const device = await this.deviceRepository.findOne({
      where: { id: payload.deviceId, isDeleted: false },
      relations: { branch: true },
    });
    if (!device) {
      throw new UnauthorizedException('Không tìm thấy thiết bị hoặc đã bị xóa');
    }
    if (device.status === EDeviceStatusEnum.PENDING_ACTIVATION.code) {
      throw new UnauthorizedException('Thiết bị đang chờ duyệt kích hoạt');
    }
    return device;
  }
}
