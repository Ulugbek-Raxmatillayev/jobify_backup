import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const secret = configService.get<string>('JWT_REFRESH_SECRET');
    if (!secret) {
      throw new Error(
        'JWT_REFRESH_SECRET is not defined in environment variables',
      );
    }
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request) => {
          return request?.body?.refreshToken;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    // Find token by user ID and check if it exists
    // Note: Prisma converts model name RefreshToken to refreshToken (camelCase)
    const tokens = await (this.prisma as any).refreshToken.findMany({
      where: {
        userId: payload.sub,
      },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      take: 1,
    });

    if (tokens.length === 0) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const token = tokens[0];

    if (token.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    if (!token.user.isActive) {
      throw new UnauthorizedException('User is inactive');
    }

    return { ...token.user, refreshToken: token.token };
  }
}

