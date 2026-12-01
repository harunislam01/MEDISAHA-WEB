/**
 * @file auth.guard.ts
 * @description NestJS guard for validating JWT authentication tokens on protected routes.
 */

import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../../database/prisma.service';
import type { AuthenticatedRequest, JwtPayload } from '../types/authenticated-request.interface';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly prisma: PrismaService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const token = this.extractTokenFromHeader(request);

        if (!token) {
            throw new UnauthorizedException('Bu işlem için giriş yapmanız gerekiyor.');
        }

        let payload: JwtPayload;
        try {
            payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
                secret: process.env.JWT_SECRET,
            });
        } catch {
            throw new UnauthorizedException('Geçersiz veya süresi dolmuş token.');
        }

        // YENİ: LİSANS/AKTİFLİK KONTROLÜ
        // Token geçerli olsa bile, hesap veya bağlı olduğu kurum sonradan pasife
        // alınmış ya da kurumun lisans süresi dolmuş olabilir. Token süresi (1 gün)
        // boyunca bunu tespit edebilmek için her istekte veritabanından canlı kontrol
        // yapılır — aksi halde pasife alınan bir kurum, token'ı geçerli olduğu sürece
        // sistemi kullanmaya devam edebilirdi.
        if (payload.role !== 'ADMIN') {
            await this.assertAccountIsUsable(payload);
        }

        request.user = payload;
        return true;
    }

    private async assertAccountIsUsable(payload: JwtPayload): Promise<void> {
        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: {
                isActive: true,
                institution: { select: { isActive: true, licenseExpiresAt: true } },
            },
        });

        if (!user) {
            throw new UnauthorizedException('Kullanıcı artık sistemde bulunmuyor.');
        }

        if (!user.isActive) {
            throw new ForbiddenException({
                statusCode: 403,
                errorCode: 'ACCOUNT_INACTIVE',
                message: 'Hesabınız pasif duruma alınmış. Lütfen yöneticinizle iletişime geçin.',
            });
        }

        if (!user.institution) {
            return;
        }

        if (!user.institution.isActive) {
            throw new ForbiddenException({
                statusCode: 403,
                errorCode: 'INSTITUTION_INACTIVE',
                message: 'Kurumunuzun sistem erişimi yönetici tarafından pasif duruma alınmıştır.',
            });
        }

        if (user.institution.licenseExpiresAt && user.institution.licenseExpiresAt < new Date()) {
            throw new ForbiddenException({
                statusCode: 403,
                errorCode: 'LICENSE_EXPIRED',
                message: 'Kurumunuzun lisans süresi dolmuştur. Lütfen sistem yöneticisiyle iletişime geçerek lisansınızı yenileyin.',
            });
        }
    }

    private extractTokenFromHeader(request: AuthenticatedRequest): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}
