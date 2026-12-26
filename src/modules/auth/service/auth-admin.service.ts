import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Brackets, In } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { configEnv } from '~/config/env';
import { resolveIpGeolocation } from '~/core/helpers/ip-geolocation.helper';
import SecurityHelper from '~/core/helpers/security.helper';
import { parseUserAgent } from '~/core/helpers/user-agent.helper';
import { PaginationDto } from '~/dto';
import { UserTokenEntity } from '~/entities';
import {
  BlockedDeviceRepository,
  UserRepository,
  UserTokenRepository,
} from '~/repositories';
import {
  AdminLoginDto,
  FilterSessionDto,
  LockDeviceDto,
  UpdatePasswordDto,
} from '../dto';

const {
  JWT_EXPIRY,
  JWT_SECRET,
  JWT_REFRESH_TOKEN_EXPIRY,
  JWT_REFRESH_TOKEN_SECRET,
  KEY_SECRET,
  SYSADMIN_PASSWORD,
} = configEnv();

@Injectable()
export class AuthAdminService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userTokenRepository: UserTokenRepository,
    private readonly blockedDeviceRepository: BlockedDeviceRepository,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    data: AdminLoginDto,
    userAgent: string,
    tokenId: string,
    ipAddress: string,
  ) {
    const resolvedTokenId = tokenId || uuidv4();

    if (await this.isDeviceBlocked(resolvedTokenId)) {
      throw new BadRequestException(
        'Thiết bị này đã bị khóa, không thể đăng nhập',
      );
    }

    const user = await this.userRepository.findOne({
      where: { username: data.username, isDeleted: false },
    });
    if (!user) {
      throw new BadRequestException('Tài khoản hoặc mật khẩu không chính xác');
    }
    if (user.status !== 'ACTIVE') {
      throw new BadRequestException(
        'Tài khoản đã bị khóa hoặc ngừng hoạt động',
      );
    }
    const isPasswordMatch = await user.comparePassword(data.password);
    if (!isPasswordMatch) {
      throw new BadRequestException('Tài khoản hoặc mật khẩu không chính xác');
    }

    const payload = {
      sub: user.id,
      username: user.username,
      companyId: user.companyId,
      isAdmin: user.isAdmin,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: JWT_SECRET,
      expiresIn: JWT_EXPIRY as any,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: JWT_REFRESH_TOKEN_SECRET,
      expiresIn: JWT_REFRESH_TOKEN_EXPIRY as any,
    });

    const accessTokenHash = await SecurityHelper.hash(accessToken);
    const refreshTokenHash = await SecurityHelper.hash(refreshToken);

    const parsedUa = parseUserAgent(userAgent);
    const geo = await resolveIpGeolocation(ipAddress);
    const now = new Date();

    const userToken = this.userTokenRepository.create({
      userId: user.id,
      accessTokenHash,
      refreshTokenHash,
      ipAddress: geo.ipAddress || ipAddress,
      clientType: parsedUa.os,
      tokenId: resolvedTokenId,
      note: parsedUa.browser,
      userAgent,
      browser: parsedUa.browser,
      browserVersion: parsedUa.browserVersion,
      osVersion: parsedUa.osVersion,
      deviceType: parsedUa.deviceType,
      country: geo.country,
      countryCode: geo.countryCode,
      region: geo.region,
      city: geo.city,
      latitude: geo.latitude,
      longitude: geo.longitude,
      timezone: geo.timezone,
      isp: geo.isp,
      loginLocation: geo.loginLocation,
      lastActiveAt: now,
    });
    await this.userTokenRepository.save(userToken);

    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    const userSession = {
      id: user.id,
      username: user.username,
      email: user.email || '',
      phone: user.phone,
      fullName: user.fullName,
      isAdmin: user.isAdmin,
      role: user.isAdmin ? 'admin' : 'user',
      isActive: user.status === 'ACTIVE',
    };

    return {
      user: userSession,
      accessToken,
      refreshToken,
      tokenId: resolvedTokenId,
    };
  }

  async logout(user: any, tokenId?: string) {
    if (tokenId) {
      await this.userTokenRepository.update(
        { userId: user.id, tokenId, isDeleted: false },
        { isDeleted: true },
      );
    } else {
      await this.userTokenRepository.update(
        { userId: user.id, isDeleted: false },
        { isDeleted: true },
      );
    }
    return { message: 'Đăng xuất thành công' };
  }

  async refreshToken(body: { refreshToken: string }) {
    try {
      const payload = await this.jwtService.verifyAsync(body.refreshToken, {
        secret: JWT_REFRESH_TOKEN_SECRET,
      });

      const user = await this.userRepository.findOne({
        where: { id: payload.sub, isDeleted: false },
      });

      if (!user || user.status !== 'ACTIVE') {
        throw new BadRequestException('Không thể làm mới token');
      }

      const activeTokens = await this.userTokenRepository.find({
        where: { userId: user.id, isDeleted: false },
      });

      let matchedToken = null;
      for (const tokenEntity of activeTokens) {
        if (tokenEntity.refreshTokenHash) {
          const isMatch = await SecurityHelper.compare(
            body.refreshToken,
            tokenEntity.refreshTokenHash,
          );
          if (isMatch) {
            matchedToken = tokenEntity;
            break;
          }
        }
      }

      if (!matchedToken) {
        throw new BadRequestException('Token không hợp lệ hoặc đã hết hạn');
      }

      if (
        matchedToken.tokenId &&
        (await this.isDeviceBlocked(matchedToken.tokenId))
      ) {
        matchedToken.isDeleted = true;
        await this.userTokenRepository.save(matchedToken);
        throw new BadRequestException(
          'Thiết bị này đã bị khóa, không thể làm mới token',
        );
      }

      const newPayload = {
        sub: user.id,
        username: user.username,
        companyId: user.companyId,
        isAdmin: user.isAdmin,
      };

      const accessToken = await this.jwtService.signAsync(newPayload, {
        secret: JWT_SECRET,
        expiresIn: JWT_EXPIRY as any,
      });

      const newRefreshToken = await this.jwtService.signAsync(newPayload, {
        secret: JWT_REFRESH_TOKEN_SECRET,
        expiresIn: JWT_REFRESH_TOKEN_EXPIRY as any,
      });

      matchedToken.accessTokenHash = await SecurityHelper.hash(accessToken);
      matchedToken.refreshTokenHash =
        await SecurityHelper.hash(newRefreshToken);
      matchedToken.lastActiveAt = new Date();
      await this.userTokenRepository.save(matchedToken);

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (e) {
      if (e instanceof BadRequestException) throw e;
      throw new BadRequestException('Token không hợp lệ hoặc đã hết hạn');
    }
  }

  async updatePassword(info: UpdatePasswordDto, user: any) {
    const userDb = await this.userRepository.findOne({
      where: { id: user.id, isDeleted: false },
    });
    if (!userDb) {
      throw new BadRequestException('Không tìm thấy người dùng');
    }
    const isPasswordMatch = await userDb.comparePassword(info.currentPassword);
    if (!isPasswordMatch) {
      throw new BadRequestException('Mật khẩu hiện tại không chính xác');
    }
    userDb.password = info.newPassword;
    await this.userRepository.save(userDb);
    return { message: 'Đổi mật khẩu thành công' };
  }

  async getInfoUser(user: any) {
    const userSession = {
      id: user.id,
      username: user.username,
      email: user.email || '',
      phone: user.phone,
      fullName: user.fullName,
      isAdmin: user.isAdmin,
      role: user.isAdmin ? 'admin' : 'user',
      isActive: user.status === 'ACTIVE',
      companyId: user.companyId,
      branchId: user.branchId,
      company: await this.getCompanyOfUser(user.id),
    };
    return { data: userSession };
  }

  private async getCompanyOfUser(userId: string) {
    const found = await this.userRepository.findOne({
      where: { id: userId },
      relations: { company: true },
      select: { id: true, company: { id: true, name: true } },
    });
    return found?.company || null;
  }

  getTokenId() {
    return uuidv4();
  }

  async verifySessionManagerPassword(password: string, user: any) {
    if (!SYSADMIN_PASSWORD || password !== SYSADMIN_PASSWORD) {
      throw new BadRequestException('Mật khẩu quản lý phiên không chính xác');
    }

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, type: 'session-manager' },
      { secret: KEY_SECRET, expiresIn: '30m' },
    );

    return { accessToken, message: 'Xác thực thành công' };
  }

  async paginationSessions(
    body: PaginationDto<FilterSessionDto>,
    currentTokenId?: string,
  ) {
    const qb = this.userTokenRepository
      .createQueryBuilder('token')
      .leftJoinAndSelect('token.user', 'user')
      .leftJoinAndSelect('user.company', 'company')
      .where('token.isDeleted = :isDeleted', { isDeleted: false });

    const where = body.where || {};

    if (where.userId) {
      qb.andWhere('token.userId = :userId', { userId: where.userId });
    }
    if (where.username) {
      qb.andWhere('user.username ILIKE :username', {
        username: `%${where.username}%`,
      });
    }
    if (where.clientType) {
      qb.andWhere('token.clientType = :clientType', {
        clientType: where.clientType,
      });
    }
    if (where.tokenId) {
      qb.andWhere('token.tokenId ILIKE :tokenId', {
        tokenId: `%${where.tokenId}%`,
      });
    }
    if (where.ipAddress) {
      qb.andWhere('token.ipAddress ILIKE :ipAddress', {
        ipAddress: `%${where.ipAddress}%`,
      });
    }
    if (where.city) {
      qb.andWhere('token.city ILIKE :city', { city: `%${where.city}%` });
    }
    if (where.country) {
      qb.andWhere('token.country ILIKE :country', {
        country: `%${where.country}%`,
      });
    }
    if (where.loginLocation) {
      qb.andWhere('token.loginLocation ILIKE :loginLocation', {
        loginLocation: `%${where.loginLocation}%`,
      });
    }

    if (where.isBlocked === true) {
      qb.innerJoin(
        'blocked_devices',
        'blocked',
        'blocked."tokenId" = token."tokenId" AND blocked."isDeleted" = false',
      );
    } else if (where.isBlocked === false) {
      qb.leftJoin(
        'blocked_devices',
        'blocked',
        'blocked."tokenId" = token."tokenId" AND blocked."isDeleted" = false',
      ).andWhere('blocked.id IS NULL');
    }

    qb.orderBy('token.createdAt', 'DESC').skip(body.skip).take(body.take);

    const [tokens, total] = await qb.getManyAndCount();

    const tokenIds = tokens
      .map((t) => t.tokenId)
      .filter((id): id is string => !!id);

    const blockedSet = new Set<string>();
    if (tokenIds.length > 0) {
      const blocked = await this.blockedDeviceRepository.find({
        where: { tokenId: In(tokenIds), isDeleted: false },
      });
      blocked.forEach((b) => blockedSet.add(b.tokenId));
    }

    const list = tokens.map((token) =>
      this.mapSessionRecord(token, blockedSet, currentTokenId),
    );

    return { data: list, total };
  }

  private mapSessionRecord(
    token: UserTokenEntity,
    blockedSet: Set<string>,
    currentTokenId?: string,
  ) {
    const deviceKey = token.tokenId || token.id;
    return {
      id: token.id,
      userId: token.userId,
      username: token.user?.username,
      fullName: token.user?.fullName,
      email: token.user?.email,
      phone: token.user?.phone,
      isAdmin: token.user?.isAdmin,
      companyId: token.user?.companyId,
      companyName: token.user?.company?.name,
      ipAddress: token.ipAddress,
      clientType: token.clientType,
      osVersion: token.osVersion,
      browser: token.browser || token.note,
      browserVersion: token.browserVersion,
      deviceType: token.deviceType,
      tokenId: token.tokenId,
      note: token.note,
      userAgent: token.userAgent,
      country: token.country,
      countryCode: token.countryCode,
      region: token.region,
      city: token.city,
      latitude: token.latitude ? Number(token.latitude) : undefined,
      longitude: token.longitude ? Number(token.longitude) : undefined,
      timezone: token.timezone,
      isp: token.isp,
      loginLocation: token.loginLocation,
      createdAt: token.createdAt,
      lastActiveAt: token.lastActiveAt,
      isBlocked: token.tokenId ? blockedSet.has(token.tokenId) : false,
      isCurrentSession: !!(
        currentTokenId &&
        token.tokenId &&
        token.tokenId === currentTokenId
      ),
      canLockDevice: !!token.tokenId || !!token.id,
      deviceKey,
    };
  }

  async paginationUserToken(body: PaginationDto<any>, currentTokenId?: string) {
    return this.paginationSessions(body, currentTokenId);
  }

  async revokeSession(body: { id: string }) {
    const token = await this.userTokenRepository.findOne({
      where: { id: body.id, isDeleted: false },
    });
    if (!token) {
      throw new BadRequestException('Không tìm thấy phiên đăng nhập');
    }
    token.isDeleted = true;
    await this.userTokenRepository.save(token);
    return { message: 'Thu hồi phiên đăng nhập thành công' };
  }

  async removeToken(_user: any, body: { id: string }) {
    return this.revokeSession(body);
  }

  async lockDevice(body: LockDeviceDto, actor: any) {
    const { reason, sessionId } = body;
    let tokenId = body.tokenId;

    if (!tokenId && sessionId) {
      const session = await this.userTokenRepository.findOne({
        where: { id: sessionId, isDeleted: false },
      });
      if (!session) {
        throw new BadRequestException('Không tìm thấy phiên đăng nhập');
      }
      tokenId = session.tokenId || `legacy-session-${session.id}`;
      if (!session.tokenId) {
        session.tokenId = tokenId;
        await this.userTokenRepository.save(session);
      }
    }

    if (!tokenId) {
      throw new BadRequestException('Không xác định được thiết bị để khóa');
    }

    const existing = await this.blockedDeviceRepository.findOne({
      where: { tokenId, isDeleted: false },
    });
    if (existing) {
      throw new BadRequestException('Thiết bị này đã bị khóa');
    }

    const latestSession = await this.userTokenRepository.findOne({
      where: { tokenId, isDeleted: false },
      order: { createdAt: 'DESC' },
    });

    const blocked = this.blockedDeviceRepository.create({
      tokenId,
      userId: latestSession?.userId,
      ipAddress: latestSession?.ipAddress,
      clientType: latestSession?.clientType,
      note: latestSession?.loginLocation || latestSession?.note,
      blockedBy: actor.id,
      reason,
    });
    await this.blockedDeviceRepository.save(blocked);

    await this.userTokenRepository.update(
      { tokenId, isDeleted: false },
      { isDeleted: true },
    );

    return { message: 'Khóa thiết bị thành công' };
  }

  async unlockDevice(body: { tokenId: string }) {
    const blocked = await this.blockedDeviceRepository.findOne({
      where: { tokenId: body.tokenId, isDeleted: false },
    });
    if (!blocked) {
      throw new BadRequestException('Thiết bị này chưa bị khóa');
    }
    blocked.isDeleted = true;
    await this.blockedDeviceRepository.save(blocked);
    return { message: 'Mở khóa thiết bị thành công' };
  }

  async cleanExpiredTokens() {
    const result = await this.userTokenRepository
      .createQueryBuilder()
      .update()
      .set({ isDeleted: true })
      .where('isDeleted = :isDeleted', { isDeleted: false })
      .andWhere(
        new Brackets((qb) => {
          qb.where('accessTokenHash IS NULL').orWhere(
            'refreshTokenHash IS NULL',
          );
        }),
      )
      .execute();

    return {
      message: 'Dọn dẹp phiên đăng nhập không hợp lệ thành công',
      affected: result.affected || 0,
    };
  }

  async isDeviceBlocked(tokenId: string): Promise<boolean> {
    if (!tokenId) return false;
    const blocked = await this.blockedDeviceRepository.findOne({
      where: { tokenId, isDeleted: false },
    });
    return !!blocked;
  }
}
