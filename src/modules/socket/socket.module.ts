import { Module } from '@nestjs/common';
import { SocketGatewayService } from './socket.service';
import { DatabaseModule } from '~/database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [],
  providers: [SocketGatewayService],
  exports: [SocketGatewayService],
})
export class SocketModule {}
