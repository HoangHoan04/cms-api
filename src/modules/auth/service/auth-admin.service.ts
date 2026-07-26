import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';
import { configEnv } from '~/config/env';
import { PaginationDto } from '~/dto';
import { UserRepository, UserTokenRepository } from '~/repositories';
import { AdminLoginDto, UpdatePasswordDto } from '../dto';

const {
  JWT_EXPIRY,
  JWT_SECRET,
  JWT_REFRESH_TOKEN_EXPIRY,
  JWT_REFRESH_TOKEN_SECRET,
} = configEnv();

@Injectable()
export class AuthAdminService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userTokenRepository: UserTokenRepository,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    data: AdminLoginDto,
    userAgent: string,
    tokenId: string,
    ipAddress: string,
  ) {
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

    // Save token session details
    const userToken = this.userTokenRepository.create({
      userId: user.id,
      accessToken,
      refreshToken,
      ipAddress,
      clientType: this.getOsByUserAgent(userAgent) || 'Unknown',
      tokenId,
      note: this.getBrowserByUserAgent(userAgent) || 'Unknown',
    });
    await this.userTokenRepository.save(userToken);

    // Update last login
    user.lastLoginAt = new Date();
    await this.userRepository.save(user);

    // Prepare response session DTO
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
    };
  }

  async logout(user: any) {
    await this.userTokenRepository.update(
      { userId: user.id, isDeleted: false },
      { isDeleted: true },
    );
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

      const activeToken = await this.userTokenRepository.findOne({
        where: { refreshToken: body.refreshToken, isDeleted: false },
      });

      if (!activeToken) {
        throw new BadRequestException('Token không hợp lệ hoặc đã hết hạn');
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

      // Update tokens
      activeToken.accessToken = accessToken;
      activeToken.refreshToken = newRefreshToken;
      await this.userTokenRepository.save(activeToken);

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (e) {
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

  /** lấy thông tin theo user hiện tại */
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
    };
    return { data: userSession };
  }

  /** Lấy id uuid */
  getTokenId() {
    return uuidv4();
  }

  async paginationUserToken(body: PaginationDto<any>) {
    const [list, total] = await this.userTokenRepository.findAndCount({
      where: { isDeleted: false },
      order: { createdAt: 'DESC' },
      skip: body.skip,
      take: body.take,
    });
    return { list, total };
  }

  async removeToken(user: any, body: { id: string }) {
    const token = await this.userTokenRepository.findOne({
      where: { id: body.id, isDeleted: false },
    });
    if (token) {
      token.isDeleted = true;
      await this.userTokenRepository.save(token);
    }
    return { message: 'Success' };
  }

  /** Lấy hệ điều hành từ user agent */
  private getOsByUserAgent(userAgent: string): string {
    if (!userAgent) return 'Unknown';
    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Macintosh')) return 'MacOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iPhone') || userAgent.includes('iPad'))
      return 'iOS';
    return 'Unknown';
  }

  private getBrowserByUserAgent(userAgent: string): string {
    if (!userAgent) return 'Unknown';
    if (userAgent.includes('Edg')) return 'Edge';
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Firefox')) return 'Firefox';
    return 'Unknown';
  }
}
