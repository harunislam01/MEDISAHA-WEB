/**
 * @file auth.module.ts
 * @description Authentication module configuring JWT, Passport, and Auth providers.
 */

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from '../../database/prisma.module';
import { AuthRepository } from './auth.repository';

// YENİ: JWT_SECRET artık zorunlu. Önceden burada process.env.JWT_SECRET boşsa sabit/tahmin
// edilebilir bir anahtara ("MedisahaCokGizliAnahtar123") sessizce düşülüyordu — bu, .env
// yanlışlıkla eksik dağıtıldığında (örn. yeni bir sunucuya deploy ederken) tüm JWT
// imzalama/doğrulamanın herkesçe bilinen sabit bir anahtarla yapılması anlamına geliyordu.
// Artık .env eksikse uygulama hiç açılmıyor; bu, production'da "yanlışlıkla güvensiz çalışma"
// yerine "hemen fark edilen başlatma hatası" tercih edilmesi anlamına gelir.
//
// DİKKAT: Doğrulama artık modül yüklenirken (import anında) DEĞİL, ConfigModule .env
// dosyasını okuduktan sonra registerAsync factory'si içinde yapılır. Önceden yapılan
// doğrudan process.env kontrolü, .env henüz yüklenmediği için tanımlı bir JWT_SECRET
// varken bile hata fırlatıyordu.
const JWT_EXPIRES_IN = '1d';
const MIN_PRODUCTION_SECRET_LENGTH = 32;

@Module({
  imports: [
    PassportModule,
    PrismaModule,
    ThrottlerModule,
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const jwtSecret = configService.get<string>('JWT_SECRET');
        if (!jwtSecret) {
          throw new Error(
            'JWT_SECRET ortam değişkeni tanımlı değil. Uygulama güvenlik nedeniyle başlatılamıyor. ' +
              '.env dosyasına güçlü, rastgele bir JWT_SECRET değeri eklemeniz gerekiyor.',
          );
        }

        if (
          configService.get<string>('NODE_ENV') === 'production' &&
          jwtSecret.length < MIN_PRODUCTION_SECRET_LENGTH
        ) {
          throw new Error(
            `Production ortamında JWT_SECRET en az ${MIN_PRODUCTION_SECRET_LENGTH} karakter olmalıdır.`,
          );
        }

        return {
          secret: jwtSecret,
          signOptions: { expiresIn: JWT_EXPIRES_IN },
        };
      },
    }),
  ],
  exports: [AuthService],
  providers: [AuthService, AuthRepository],
  controllers: [AuthController],
})
export class AuthModule {}
