import { Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '~/common/guards';
import { DeviceService } from '../device.service';

@ApiTags('Admin - Device')
@Controller('device')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class DeviceAdminController {
  constructor(private readonly service: DeviceService) {}
}
