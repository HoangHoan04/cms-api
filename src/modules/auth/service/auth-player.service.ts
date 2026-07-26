import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { configEnv } from '~/config/env';
import { DefTransaction } from '~/core/decorator';
import { UserDto } from '../../../dto/user.dto';
import { UserLoginDto } from '../dto';

const {
  JWT_EXPIRY,
  JWT_SECRET,
  JWT_REFRESH_TOKEN_SECRET,
  JWT_REFRESH_TOKEN_EXPIRY,
} = configEnv();
@Injectable()
export class AuthPlayerService {
  constructor() {}

  async login() {}

  async updatePassword() {}

  async normalLogin() {}

  @DefTransaction()
  async loginWithGoogle() {}

  async ssoRegister(googleUser: UserLoginDto) {}

  async isRequireCompleteCustomerInformation(user: any) {}

  async loginInfo() {}

  async getInfoUser(user: UserDto) {}

  getTokenId() {
    return uuidv4();
  }

  checkTimeZone() {}
}
