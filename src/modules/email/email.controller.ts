import { Body } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DefController, DefPost } from '~/core/decorator';
import { EmailService } from './email.service';

@ApiTags('Email')
@DefController('email')
export class EmailController {
  constructor(private readonly service: EmailService) {}

  @ApiOperation({ summary: 'Gửi email xác thực đăng ký tài khoản' })
  @DefPost('send-verify-email')
  public async sendVerify(@Body() data: { email: string; otpCode: string }) {
    return await this.service.sendEmailVerify(data);
  }
}
