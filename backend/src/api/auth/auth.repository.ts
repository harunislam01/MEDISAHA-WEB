/**
 * @file auth.repository.ts
 * @description Data access layer for user authentication queries.
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AuthRepository {
    constructor(private readonly prisma: PrismaService) { }

    async findUserByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    /** YENİ: Lisans/aktiflik kontrolü için kurum bilgisiyle birlikte kullanıcıyı getirir. */
    async findUserByEmailWithInstitution(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
            include: {
                institution: { select: { isActive: true, licenseExpiresAt: true } },
            },
        });
    }
}
