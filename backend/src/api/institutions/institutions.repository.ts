/**
 * @file institutions.repository.ts
 * @description Data access layer for healthcare institution management and transactions.
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import type { CreateInstitutionDto, UpdateInstitutionDto } from './dto/institutions.dto';

@Injectable()
export class InstitutionsRepository {
    constructor(private readonly prisma: PrismaService) { }

    async findUserByEmail(email: string) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    async findInstitutionByName(name: string) {
        return this.prisma.institution.findFirst({ where: { name } });
    }

    async createWithUser(dto: CreateInstitutionDto, hashedPassword: string) {
        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email: dto.email,
                    password: hashedPassword,
                    role: 'INSTITUTION',
                    isActive: true,
                },
            });

            return tx.institution.create({
                data: {
                    name: dto.name,
                    managerName: dto.managerName,
                    phone: dto.phone,
                    address: dto.address,
                    city: dto.city,
                    district: dto.district,
                    users: { connect: { id: user.id } },
                },
                include: {
                    users: { select: { email: true, role: true, isActive: true } },
                },
            });
        });
    }

    async findAll() {
        return this.prisma.institution.findMany({
            include: { users: { select: { email: true, isActive: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findPublic() {
        return this.prisma.institution.findMany({
            where: { isActive: true },
            select: { id: true, name: true, city: true, district: true },
            orderBy: { name: 'asc' },
        });
    }

    async findOne(id: string) {
        return this.prisma.institution.findUnique({
            where: { id },
            include: { users: { select: { email: true, isActive: true } } },
        });
    }

    async updateWithUsers(id: string, dto: UpdateInstitutionDto) {
        return this.prisma.$transaction(async (tx) => {
            if (dto.isActive !== undefined) {
                await tx.user.updateMany({
                    where: { institutionId: id },
                    data: { isActive: dto.isActive },
                });
            }

            return tx.institution.update({
                where: { id },
                data: {
                    name: dto.name,
                    managerName: dto.managerName,
                    phone: dto.phone,
                    address: dto.address,
                    city: dto.city,
                    district: dto.district,
                    isActive: dto.isActive,
                },
            });
        });
    }

    async remove(id: string) {
        return this.prisma.institution.delete({ where: { id } });
    }

    async renewLicense(
        id: string,
        payment: { newExpiresAt: Date; amount: number; months: number; note?: string; recordedByAdminId: string },
    ) {
        return this.prisma.$transaction(async (tx) => {
            const institution = await tx.institution.update({
                where: { id },
                data: {
                    licenseExpiresAt: payment.newExpiresAt,
                    isActive: true, // Yenileme, varsa pasiflik durumunu da otomatik kaldırır
                },
            });

            // Kurum pasifken yenilendiyse, bağlı kullanıcı hesaplarını da tekrar aktive et
            await tx.user.updateMany({
                where: { institutionId: id, isActive: false },
                data: { isActive: true },
            });

            await tx.licensePayment.create({
                data: {
                    institutionId: id,
                    amount: payment.amount,
                    months: payment.months,
                    newExpiresAt: payment.newExpiresAt,
                    note: payment.note,
                    recordedByAdminId: payment.recordedByAdminId,
                },
            });

            return institution;
        });
    }

    async getLicenseHistory(id: string) {
        return this.prisma.licensePayment.findMany({
            where: { institutionId: id },
            orderBy: { paidAt: 'desc' },
        });
    }
}