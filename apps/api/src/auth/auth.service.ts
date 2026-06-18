import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { EmailService } from './email.service';
import { AuthenticatedUser } from './types/authenticated-user.type';

type TokenPair = {
  accessToken: string;
  refreshToken: string;
  user: AuthenticatedUser;
};

type RefreshTokenPayload = {
  sub: string;
  email: string;
  role: string;
  tokenId: string;
};

@Injectable()
export class AuthService {
  private readonly magicTokenTtlMs = 15 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async requestMagicLink(email: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.upsert({
      where: { email: normalizedEmail },
      update: {},
      create: {
        email: normalizedEmail,
        name: this.buildDefaultName(normalizedEmail),
        role: 'parent',
      },
    });

    const token = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(Date.now() + this.magicTokenTtlMs);

    await this.prisma.magicLoginToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    await this.emailService.sendMagicLink(
      normalizedEmail,
      this.buildMagicLink(token),
    );
  }

  async verifyMagicLink(token: string | undefined): Promise<TokenPair> {
    if (!token) {
      throw new BadRequestException('Token đăng nhập là bắt buộc');
    }

    const tokenHash = this.hashToken(token);
    const magicLoginToken = await this.prisma.magicLoginToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !magicLoginToken ||
      magicLoginToken.usedAt ||
      magicLoginToken.expiresAt.getTime() <= Date.now()
    ) {
      throw new UnauthorizedException(
        'Magic link không hợp lệ hoặc đã hết hạn',
      );
    }

    const user = magicLoginToken.user;
    const authUser = this.toAuthenticatedUser(user);
    const refreshToken = await this.signRefreshToken(authUser);

    await this.prisma.$transaction([
      this.prisma.magicLoginToken.update({
        where: { id: magicLoginToken.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { refreshTokenHash: this.hashToken(refreshToken) },
      }),
    ]);

    return {
      accessToken: await this.signAccessToken(authUser),
      refreshToken,
      user: authUser,
    };
  }

  async refreshAccessToken(refreshToken: string | undefined): Promise<string> {
    if (!refreshToken) {
      throw new UnauthorizedException('Thiếu refresh_token');
    }

    let payload: RefreshTokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        { secret: this.getRefreshTokenSecret() },
      );
    } catch {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }

    const refreshTokenHash = this.hashToken(refreshToken);
    if (refreshTokenHash !== user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }

    return this.signAccessToken(this.toAuthenticatedUser(user));
  }

  private async signAccessToken(user: AuthenticatedUser): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      {
        secret: this.getAccessTokenSecret(),
        expiresIn: '15m',
      },
    );
  }

  private async signRefreshToken(user: AuthenticatedUser): Promise<string> {
    return this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        tokenId: randomUUID(),
      },
      {
        secret: this.getRefreshTokenSecret(),
        expiresIn: '30d',
      },
    );
  }

  private hashToken(token: string): string {
    const salt = this.configService.get<string>(
      'AUTH_TOKEN_HASH_SALT',
      'english-daily-dev-token-salt',
    );

    return createHash('sha256').update(`${salt}:${token}`).digest('hex');
  }

  private buildMagicLink(token: string): string {
    const baseUrl = this.configService.get<string>(
      'APP_URL',
      'http://localhost:3000',
    );

    return `${baseUrl}/auth/verify?token=${encodeURIComponent(token)}`;
  }

  private buildDefaultName(email: string): string {
    return email.split('@')[0] || 'Parent';
  }

  private toAuthenticatedUser(user: {
    id: string;
    email: string;
    role: string;
  }): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  }

  private getAccessTokenSecret(): string {
    return this.configService.get<string>(
      'JWT_ACCESS_SECRET',
      'english-daily-dev-access-secret',
    );
  }

  private getRefreshTokenSecret(): string {
    return this.configService.get<string>(
      'JWT_REFRESH_SECRET',
      'english-daily-dev-refresh-secret',
    );
  }
}
