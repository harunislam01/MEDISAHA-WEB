import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from 'src/database/prisma.module';
import { AuthRepository } from './auth.reporsitory';

@Module({
  imports: [
    PassportModule,
    PrismaModule,  // PrismaService'i içeride kullanabilmek için import ediyoruz.
    JwtModule.register({
      global: true,  // JWT'yi tüm uygulamada geçerli kıl
      secret: process.env.JWT_SECRET || 'MedisahaCokGizliAnahtar123', // .env dosyasındaki key, yoksa fallback
      signOptions: { expiresIn: '1d' }, // Token ömrü 1 gün
    }),

  ],
  exports: [AuthService],
  providers: [AuthService, AuthRepository],
  controllers: [AuthController]
})
export class AuthModule { }
