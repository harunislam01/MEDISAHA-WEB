import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/auth.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '@prisma/client';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    // @Post('register')
    // @HttpCode(HttpStatus.CREATED)
    // async register(@Body() dto: RegisterDto) {
    //     return this.authService.register(dto);
    // }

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