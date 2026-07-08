import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { from } from 'rxjs';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { use } from 'passport';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }
    // REGISTER (KAYIT OLMA) AKIŞI
    async register(dto: RegisterDto) {
        const { email, password } = dto;

        // 1. Bu e-posta zaten var mı? (Unique kontrolü)
        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new BadRequestException('Bu e-posta adresi zaten kullanımda.');
        }

        // 2. Güvenli Şifreleme (Bcrypt)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 3. Veri tabanına yeni kullanıcıyı yazma
        const newUser = await this.prisma.user.create({
            data: {
                email,
                password: hashedPassword, // Ham şifreyi değil hashlenmiş olanı veriyoruz
            },
        });

        // 4. Güvenli Yanıt (Şifre alanını asla dışarı sızdırmıyoruz)
        return {
            message: 'Kullanıcı başarıyla oluşturuldu.',
            user: {
                id: newUser.id,
                email: newUser.email,
                role: newUser.role,
            },
        };
    }

    // LOGIN (GİRİŞ YAPMA) AKIŞI
    async login(dto: LoginDto) {
        const { email, password } = dto;
        // 1. Kullanıcıyı bul
        const user = await this.prisma.user.findUnique({
            where: { email },
        });
        // 2. Güvenli Hata Tasarımı:
        // Kullanıcı yoksa da, şifre yanlışsa da "E-posta veya şifre hatalı" dönüyoruz.
        // Saldırgan sistemde e-postanın kayıtlı olup olmadığını tahmin edemesin diye!
        if (!user) {
            throw new UnauthorizedException('E-posta veya şifre hatalı.');
        }
        // 3. Şifreyi doğrula
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('E-posta veya şifre hatalı.');
        }

        // 4. JWT Token Üretimi (Bilet Kesimi)
        // Token içine asla şifre gibi gizli bilgileri koymuyoruz. Sadece kimlik bilgileri.
        const payload = { sub: user.id, email: user.email, role: user.role };
        const token = await this.jwtService.signAsync(payload);

        return {
            message: 'Giriş Başarılı.',
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
            },
        };




    }


}
