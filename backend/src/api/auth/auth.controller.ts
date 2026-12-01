/**
 * @file auth.controller.ts
 * @description HTTP routes for user authentication, token generation, and profile verification.
 */

import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req, Get } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/auth.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '@prisma/client';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    // YENİ: Brute-force şifre denemesine karşı — aynı IP'den dakikada en fazla 5 giriş denemesi.
    // ThrottlerGuard sadece bu uç noktaya uygulanır, projenin geri kalanındaki davranışı
    // değiştirmemek için global olarak etkinleştirilmemiştir.
    @UseGuards(ThrottlerGuard)
    @Throttle({ default: { limit: 5, ttl: 60000 } })
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    @UseGuards(AuthGuard)
    @Get('profile')
    getProfile(@Req() req: AuthenticatedRequest) {
        return {
            message: 'Gizli verilere erişim sağlandı.',
            loggedInUser: req.user,
        };
    }

    @UseGuards(AuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @Get('admin-panel')
    getAdminData() {
        return {
            success: true,
            message: 'Kurumsal Admin Paneline Hoş Geldiniz.',
        };
    }
}