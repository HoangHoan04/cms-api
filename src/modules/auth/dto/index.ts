import { IsNotEmpty, IsString } from 'class-validator';

export class UpdatePasswordDto {
  @IsNotEmpty()
  @IsString()
  currentPassword: string;

  @IsString()
  @IsNotEmpty()
  newPassword: string;
}

export class LockAccountDto {
  @IsNotEmpty()
  @IsString()
  password: string;
}

export class UserLoginDto {}

export class AdminLoginDto {
  @IsNotEmpty()
  @IsString()
  username: string;

  @IsNotEmpty()
  @IsString()
  password: string;
}

export class VerifySessionManagerPasswordDto {
  @IsNotEmpty()
  @IsString()
  password: string;
}

export class FilterSessionDto {
  username?: string;
  userId?: string;
  clientType?: string;
  tokenId?: string;
  isBlocked?: boolean;
  ipAddress?: string;
  city?: string;
  country?: string;
  loginLocation?: string;
}

export class LockDeviceDto {
  @IsString()
  tokenId?: string;

  @IsString()
  sessionId?: string;

  @IsString()
  reason?: string;
}

export class UnlockDeviceDto {
  @IsNotEmpty()
  @IsString()
  tokenId: string;
}
