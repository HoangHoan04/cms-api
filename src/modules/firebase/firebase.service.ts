import { Injectable } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { FirebaseDto } from './dto';

dotenv.config();

@Injectable()
export class FirebaseService {
  constructor() {
    this.initializeApps();
  }

  private initializeApps() {}

  public async sendFirebase(data: FirebaseDto[]) {}

  async pushNotifier() {}
}
