/**
 * @file auth.service.ts
 * @description Business logic for authenticating users and issuing signed JWT tokens.
 */

import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/auth.dto';
import { AuthRepository } from './auth.repository';
import { AuditLogService } from '../common/audit/audit-log.service';
import { BCRYPT_SALT_ROUNDS } from '../common/constants/app.constants';

// Başlangıçta bir kez üretilen, hiçbir gerçek parolaya karşılık gelmeyen bcrypt özeti
// (kullanıcı bulunamadığında karşılaştırma süresini gerçek bir girişle eşitlemek için).
const DUMMY_BCRYPT_HASH = bcrypt.hashSync('medisaha-dummy-password-not-real', BCRYPT_SALT_ROUNDS);

@Injectable()
export class AuthService {
    constructor(
        private readonly authRepository: AuthRepository,
        private readonly jwtService: JwtService,
        private readonly auditLog: AuditLogService,
    ) { }

    async login(dto: LoginDto) {
        const user = await this.authRepository.findUserByEmailWithInstitution(dto.email);

        if (!user) {
            // Kullanıcı yoksa da bir bcrypt karşılaştırması yap: yanıt süresi farkı üzerinden
            // hangi e-postaların kayıtlı olduğunun anlaşılmasını (kullanıcı numaralandırma) zorlaştırır.
            await bcrypt.compare(dto.password, DUMMY_BCRYPT_HASH);
            await this.auditLog.record({
                action: 'LOGIN_FAILED',
                actorEmail: dto.email,
                metadata: { reason: 'USER_NOT_FOUND' },
            });
            throw new UnauthorizedException('E-posta veya şifre hatalı.');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            await this.auditLog.record({
                action: 'LOGIN_FAILED',
                actorUserId: user.id,
                actorEmail: user.email,
                metadata: { reason: 'WRONG_PASSWORD' },
            });
            throw new UnauthorizedException('E-posta veya şifre hatalı.');
        }

        // YENİ: LİSANS/AKTİFLİK KONTROLÜ (giriş anında)
        // AuthGuard her istekte aynı kontrolü tekrar yapar; burada amaç kullanıcıya
        // "giriş başarılı ama hiçbir şey çalışmıyor" kafa karışıklığı yaşatmadan,
        // doğrudan giriş ekranında net bir sebep göstermektir.
        if (user.role !== 'ADMIN') {
            if (!user.isActive) {
                await this.auditLog.record({ action: 'LOGIN_BLOCKED', actorUserId: user.id, actorEmail: user.email, metadata: { reason: 'ACCOUNT_INACTIVE' } });
                throw new ForbiddenException({ statusCode: 403, errorCode: 'ACCOUNT_INACTIVE', message: 'Hesabınız pasif duruma alınmış. Lütfen yöneticinizle iletişime geçin.' });
            }
            if (user.institution && !user.institution.isActive) {
                await this.auditLog.record({ action: 'LOGIN_BLOCKED', actorUserId: user.id, actorEmail: user.email, institutionId: user.institutionId, metadata: { reason: 'INSTITUTION_INACTIVE' } });
                throw new ForbiddenException({ statusCode: 403, errorCode: 'INSTITUTION_INACTIVE', message: 'Kurumunuzun sistem erişimi yönetici tarafından pasif duruma alınmıştır.' });
            }
            if (user.institution?.licenseExpiresAt && user.institution.licenseExpiresAt < new Date()) {
                await this.auditLog.record({ action: 'LOGIN_BLOCKED', actorUserId: user.id, actorEmail: user.email, institutionId: user.institutionId, metadata: { reason: 'LICENSE_EXPIRED' } });
                throw new ForbiddenException({ statusCode: 403, errorCode: 'LICENSE_EXPIRED', message: 'Kurumunuzun lisans süresi dolmuştur. Lütfen sistem yöneticisiyle iletişime geçerek lisansınızı yenileyin.' });
            }
        }

        await this.auditLog.record({ action: 'LOGIN_SUCCESS', actorUserId: user.id, actorEmail: user.email, actorRole: user.role, institutionId: user.institutionId });

        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            institutionId: user.institutionId,
        };

        const token = await this.jwtService.signAsync(payload);

        return {
            message: 'Giriş Başarılı.',
            access_token: token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                // DÜZELTME: Daha önce INSTITUTION rolünde user.id (giriş hesabının kendi ID'si)
                // kurum ID'si olarak kullanılıyordu. Bu, Institution tablosundaki gerçek ID ile
                // eşleşmediği için hasta/görev/finans kaydı oluştururken foreign key hatası veriyordu.
                // user.institutionId zaten createWithUser() içinde doğru şekilde set ediliyor,
                // bu yüzden olduğu gibi kullanılmalı.
                institutionId: user.institutionId,
            },
        };
    }
}