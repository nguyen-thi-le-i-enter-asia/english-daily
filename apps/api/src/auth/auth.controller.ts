import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RequestMagicLinkDto } from './dto/request-magic-link.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('magic-link')
  @HttpCode(200)
  async requestMagicLink(@Body() dto: RequestMagicLinkDto) {
    await this.authService.requestMagicLink(dto.email);

    return {
      message: 'Link đăng nhập đã được gửi tới email của bạn',
    };
  }

  @Get('verify')
  async verifyMagicLink(
    @Query('token') token: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.verifyMagicLink(token);

    response.cookie('refresh_token', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return {
      access_token: result.accessToken,
      user: result.user,
    };
  }

  @Post('refresh')
  async refreshAccessToken(@Req() request: Request) {
    const accessToken = await this.authService.refreshAccessToken(
      request.cookies?.refresh_token,
    );

    return {
      access_token: accessToken,
    };
  }
}
