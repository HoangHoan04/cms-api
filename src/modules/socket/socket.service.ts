import { Inject, Injectable } from '@nestjs/common';
import {
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { DataSource } from 'typeorm';
import { DATA_SOURCE } from '~/common/constants/typeorm';
import { EDeviceStatusEnum } from '~/common/enums';
import { DeviceEntity } from '~/entities';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
@Injectable()
export class SocketGatewayService implements OnGatewayInit {
  @WebSocketServer()
  server: Socket;

  constructor(
    @Inject(DATA_SOURCE) private readonly dataSource: DataSource,
  ) {}

  setSocketConnect: Set<string> = new Set();
  userSockets: Map<string, Set<string>> = new Map();
  deviceSockets: Map<string, Set<string>> = new Map();
  deviceHintSockets: Map<string, Set<string>> = new Map();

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
      
      // Update status to ONLINE immediately when device connects
      this.updateDeviceOnlineStatus(deviceId, true);
    }

    const deviceHintCode = client.handshake.query?.deviceHintCode as string;
    if (deviceHintCode) {
      if (!this.deviceHintSockets.has(deviceHintCode)) {
        this.deviceHintSockets.set(deviceHintCode, new Set());
      }
      this.deviceHintSockets.get(deviceHintCode).add(client.id);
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
          
          // Update status to OFFLINE immediately when all socket connections are closed
          this.updateDeviceOnlineStatus(deviceId, false);
        }
      }
    }
    for (const [hintCode, socketIds] of this.deviceHintSockets.entries()) {
      if (socketIds.has(client.id)) {
        socketIds.delete(client.id);
        if (socketIds.size === 0) {
          this.deviceHintSockets.delete(hintCode);
        }
      }
    }
  }

  private async updateDeviceOnlineStatus(deviceId: string, isOnline: boolean) {
    try {
      const deviceRepo = this.dataSource.getRepository(DeviceEntity);
      const device = await deviceRepo.findOne({
        where: { id: deviceId, isDeleted: false },
      });
      if (!device) return;

      // DO NOT auto-activate pending activation devices when socket connects
      if (isOnline && device.status === EDeviceStatusEnum.PENDING_ACTIVATION.code) {
        return;
      }

      const newStatus = isOnline
        ? EDeviceStatusEnum.ONLINE.code
        : EDeviceStatusEnum.OFFLINE.code;

      if (device.status !== newStatus) {
        const now = new Date();
        const updatePayload: Record<string, any> = {
          status: newStatus,
          updatedAt: now,
        };
        if (isOnline) {
          updatePayload.lastPingAt = now;
          updatePayload.lastLoginAt = now;
        }

        await deviceRepo.update({ id: deviceId }, updatePayload);

        this.sendDeviceStatusUpdate({
          deviceId,
          deviceName: device.name || device.deviceCode,
          status: newStatus,
        });
      }
    } catch (err) {
      console.error(
        `[SocketGatewayService] Loi khi cap nhat trang thai thiet bi ${deviceId}:`,
        err,
      );
    }
  }

  sendNewCommandNotify(deviceId: string, command: any) {
    const socketIds = this.deviceSockets.get(deviceId);
    if (socketIds && socketIds.size > 0) {
      this.server.to([...socketIds]).emit('device:newCommand', command);
    }
  }

  sendDevicePairedNotify(deviceHintCode: string, credentials: any) {
    const socketIds = this.deviceHintSockets.get(deviceHintCode);
    if (socketIds && socketIds.size > 0) {
      this.server.to([...socketIds]).emit('device:paired', credentials);
    }
  }

  sendDeviceActivatedNotify(deviceId: string) {
    const socketIds = this.deviceSockets.get(deviceId);
    if (socketIds && socketIds.size > 0) {
      this.server.to([...socketIds]).emit('device:activated', { active: true });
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
