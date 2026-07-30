import {
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class SocketGatewayService implements OnGatewayInit {
  @WebSocketServer()
  server: Socket;

  setSocketConnect: Set<string> = new Set();
  userSockets: Map<string, Set<string>> = new Map();
  deviceSockets: Map<string, Set<string>> = new Map();

  afterInit(server: Socket) {
    return;
  }

  handleConnection(client: Socket) {
    this.setSocketConnect.add(client.id);
    const userId = client.handshake.query?.userId as string;
    if (userId) {
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId).add(client.id);
    }

    const deviceId = client.handshake.query?.deviceId as string;
    if (deviceId) {
      if (!this.deviceSockets.has(deviceId)) {
        this.deviceSockets.set(deviceId, new Set());
      }
      this.deviceSockets.get(deviceId).add(client.id);
    }
  }

  @SubscribeMessage('sendMessage')
  handleMessage(client: Socket, payload: any) {
    return this.server
      .to([...this.setSocketConnect])
      .emit('sendMessage', payload);
  }

  handleDisconnect(client: Socket) {
    this.setSocketConnect.delete(client.id);
    for (const [userId, socketIds] of this.userSockets.entries()) {
      if (socketIds.has(client.id)) {
        socketIds.delete(client.id);
        if (socketIds.size === 0) {
          this.userSockets.delete(userId);
        }
      }
    }
    for (const [deviceId, socketIds] of this.deviceSockets.entries()) {
      if (socketIds.has(client.id)) {
        socketIds.delete(client.id);
        if (socketIds.size === 0) {
          this.deviceSockets.delete(deviceId);
        }
      }
    }
  }

  sendNewCommandNotify(deviceId: string, command: any) {
    const socketIds = this.deviceSockets.get(deviceId);
    if (socketIds && socketIds.size > 0) {
      this.server.to([...socketIds]).emit('device:newCommand', command);
    }
  }

  sendChangeResultMatch(matchId: string) {
    this.server
      .to([...this.setSocketConnect])
      .emit('sendChangeResultMatch', { isChangeData: true, matchId });
  }

  sendSuccessPayment() {
    this.server
      .to([...this.setSocketConnect])
      .emit('sendSuccessPayment', { isChangeData: true });
  }

  sendNotifyProgressToUser(
    userId: string,
    data: {
      sent: number;
      total: number;
      percentage: number;
      taskId: string;
      message?: string;
      status: 'processing' | 'success' | 'error';
    },
  ) {
    const socketIds = this.userSockets.get(userId);
    if (socketIds && socketIds.size > 0) {
      this.server.to([...socketIds]).emit('notifyProgressUpdate', data);
    }
  }

  /**
   * Broadcast device status change to all connected admin clients.
   * Called when heartbeat sets device ONLINE or cron sets device OFFLINE.
   */
  sendDeviceStatusUpdate(data: {
    deviceId: string;
    deviceName: string;
    status: string;
  }) {
    this.server
      .to([...this.setSocketConnect])
      .emit('device:statusChanged', data);
  }

  /**
   * Broadcast command ack result to all connected admin clients.
   * Called when a player POSTs /ack with ACKED or FAILED status.
   */
  sendCommandAck(data: {
    commandId: string;
    deviceId: string;
    deviceName: string;
    commandType: string;
    status: 'ACKED' | 'FAILED';
    failedReason?: string;
  }) {
    this.server
      .to([...this.setSocketConnect])
      .emit('device:commandAck', data);
  }
}
