import { Controller, Post, Body, Res, Req, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import type { Response as ExpressResponse } from 'express';
import type { RequestWithUser } from '../../common/types';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Role } from '../users/entities/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: ExpressResponse) {
    const user = await this.authService.validateUser(
      loginDto.email,
      loginDto.password,
    );
    if (!user) {
      throw new Error('Invalid credentials');
    }
    const tokens = await this.authService.login(user);
    // Set refresh token as HttpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth/refresh',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return { accessToken: tokens.accessToken };
  }

  @Public()
  @Post('register')
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Post('refresh')
  async refresh(
    @Body() refreshDto: RefreshTokenDto,
    @Req() req: RequestWithUser,
    @Res({ passthrough: true }) res: ExpressResponse,
  ) {
    // Prefer cookie over body
    let token = refreshDto.refreshToken;
    if (!token) {
      const cookieToken = req.cookies?.['refreshToken'];
      if (cookieToken !== undefined) {
        token = cookieToken;
      }
    }
    if (!token) {
      throw new Error('Refresh token not provided');
    }
    // At this point, token is definitely a string
    const tokenString = token as string;
    const result = await this.authService.refreshToken(tokenString);
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth/refresh',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return { accessToken: result.accessToken };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Req() req: RequestWithUser, @Res({ passthrough: true }) res: ExpressResponse) {
    const cookieToken = req.cookies?.['refreshToken'];
    let token: string | undefined = undefined;
    if (cookieToken !== undefined) {
      token = cookieToken;
    }
    if (token) {
      // Token is definitely a string here
      const tokenString = token as string;
      await this.authService.logout(tokenString);
    }
    res.clearCookie('refreshToken', { path: '/auth/refresh' });
    return { message: 'Logged out' };
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@Req() req: RequestWithUser) {
    return req.user;
  }

  // Example protected route requiring admin role
  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  getAdminInfo() {
    return { message: 'Admin access granted' };
  }
}