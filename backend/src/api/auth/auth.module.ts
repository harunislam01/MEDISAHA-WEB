/**
 * @file auth.module.ts
 * @description Authentication module configuring JWT, Passport, and Auth providers.
 */

import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from '../../database/prisma.module';
import { AuthRepository } from './auth.repository';

@Module({
  imports: [
    PassportModule,
    PrismaModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'MedisahaCokGizliAnahtar123',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  exports: [AuthService],
  providers: [AuthService, AuthRepository],
  controllers: [AuthController],
})
export class AuthModule { }
