import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FirebaseDto } from './dto';
import { FirebaseService } from './firebase.service';

@ApiBearerAuth()
@ApiTags('Firebase')
@Controller('firebase')
export class FirebaseController {
  constructor(private readonly service: FirebaseService) {}

  @ApiOperation({ summary: 'Gửi thông báo bằng fcm token' })
  @Post('send')
  public async sendFirebase(@Body() data: FirebaseDto[]) {
    return await this.service.sendFirebase(data);
  }
}
