const nodemailer = require('nodemailer');
import { Injectable } from '@nestjs/common';
import * as dotenv from 'dotenv';
import { EmailQueueService } from './email-queue.service';

dotenv.config();

@Injectable()
export class EmailService {
  private smtpEndpoint: string;
  private port: number;
  private senderAddress: string;
  private senderPassword: string;
  private transporter: any;
  constructor(private readonly emailQueue: EmailQueueService) {
    this.smtpEndpoint = 'smtp.gmail.com';
    this.port = 587;
    this.senderAddress = process.env.EMAIL_VALIDATE_ACCOUNT;
    this.senderPassword = process.env.EMAIL_VALIDATE_PASSWORD;
    this.transporter = nodemailer.createTransport({
      host: this.smtpEndpoint,
      port: this.port,
      secure: false,
      auth: {
        user: this.senderAddress,
        pass: this.senderPassword,
      },
    });
  }

  private async sendMailQueued(mailOptions: any) {
    return this.emailQueue.add(() => this.transporter.sendMail(mailOptions));
  }

  /** Gửi email xác thực đăng ký tài khoản */
  public async sendEmailVerify(data: { email: string; otpCode: string }) {
    const mailOptions = {
      from: this.senderAddress,
      to: data.email,
      subject: 'Xác minh đăng ký tài khoản',
      html: `<div style="display: flex; margin: 0 auto; justify-content: center; align-items: center; height: 100vh; font-family: Arial, Helvetica, sans-serif; box-sizing: border-box;"></div>`,
    };
    await this.transporter.sendMail(mailOptions);
    return true;
  }
}
