import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, UserRole } from './dto/auth.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '@prisma/client';

@Controller('auth')  // Ana route: http://localhost:3000/auth
export class AuthController {
    constructor(private authService: AuthService) { }

    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }

    // GİZLİ / KORUMALI ROTA (Protected Route)
    @UseGuards(AuthGuard) // Bu rotanın kapısına muhafızı diktik!
    @Get('profile')       // URL: http://localhost:3000/auth/profile
    getProfile(@Req() req: any) {
        // Muhafızın request'in içine eklediği kullanıcı bilgileri burada hazır!
        return {
            message: 'Gizli verilere erişim sağlandı.',
            loggedInUser: req.user,
        };
    }

    // YENİ KURUMSAL ROTA: SADECE ADMIN GİREBİLİR
    @UseGuards(AuthGuard, RolesGuard) // Önce kimlik doğrula (Auth), sonra yetkiyi denetle (Roles)
    @Roles(Role.ADMIN)  // Sadece admin rolündekiler girebilir!
    @Get('admin-panel')
    getAdminData() {
        return {
            succes: true,
            message: 'Kurumsal Admin Paneline Hoş Geldiniz.',
        };
    }
}
