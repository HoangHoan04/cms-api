import { Injectable } from '@nestjs/common';
import { DeviceRepository } from '~/repositories';
import { ActionLogService } from '../action-log/action-log.service';

@Injectable()
export class DeviceService {
  constructor(
    private readonly repo: DeviceRepository,
    private readonly actionLogService: ActionLogService,
  ) {}
}
