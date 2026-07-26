import { UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { DefController } from '~/core/decorator';
import { DeviceService } from '../device.service';

@ApiTags('Admin - Device')
@DefController('device')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class DeviceAdminController {
  constructor(private readonly service: DeviceService) {}
}
