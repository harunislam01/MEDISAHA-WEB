import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { AuthRepository } from './auth.reporsitory';

@Injectable()
export class AuthService {
    constructor(
        private readonly authRepository: AuthRepository,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const existingUser = await this.authRepository.findUserByEmail(dto.email);

        if (existingUser) {
            throw new BadRequestException('Bu e-posta adresi zaten kullanımda.');
        }

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const newUser = await this.authRepository.createUser(dto, hashedPassword);

        const { password, ...safeUser } = newUser;
        return safeUser;
    }

    async login(dto: LoginDto) {
        const user = await this.authRepository.findUserByEmail(dto.email);

        if (!user) {
            throw new UnauthorizedException('E-posta veya şifre hatalı.');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('E-posta veya şifre hatalı.');
        }

        const payload = { sub: user.id, email: user.email, role: user.role, institutionId: user.institutionId };
        const token = await this.jwtService.signAsync(payload);

        return {
            message: 'Giriş Başarılı.',
            access_token: token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                institutionId: user.role === 'INSTITUTION' ? user.id : user.institutionId
            }
        };
    }
}