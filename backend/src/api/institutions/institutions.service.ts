/**
 * @file institutions.service.ts
 * @description Business logic for institution onboarding, updates, and user association.
 */

import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InstitutionsRepository } from './institutions.repository';
import type { CreateInstitutionDto, UpdateInstitutionDto, RenewLicenseDto } from './dto/institutions.dto';
import * as bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from '../common/constants/app.constants';
import { AuditLogService } from '../common/audit/audit-log.service';

@Injectable()
export class InstitutionsService {
    constructor(
        private readonly institutionsRepository: InstitutionsRepository,
        private readonly auditLog: AuditLogService,
    ) { }

    async create(dto: CreateInstitutionDto) {
        const existingUser = await this.institutionsRepository.findUserByEmail(dto.email);
        if (existingUser) {
            throw new ConflictException('Bu e-posta adresi sistemde zaten kayıtlı.');
        }

        const existingInst = await this.institutionsRepository.findInstitutionByName(dto.name);
        if (existingInst) {
            throw new ConflictException('Bu kurum adı zaten kullanımda.');
        }

        const hashedPassword = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
        return this.institutionsRepository.createWithUser(dto, hashedPassword);
    }

    async findAll() {
        return this.institutionsRepository.findAll();
    }

    async findPublic() {
        return this.institutionsRepository.findPublic();
    }

    async findOne(id: string) {
        const institution = await this.institutionsRepository.findOne(id);
        if (!institution) {
            throw new NotFoundException('Aranan kurum sistemde bulunamadı.');
        }
        return institution;
    }

    async update(id: string, dto: UpdateInstitutionDto) {
        await this.findOne(id);
        return this.institutionsRepository.updateWithUsers(id, dto);
    }

    async remove(id: string) {
        await this.findOne(id);
        return this.institutionsRepository.remove(id);
    }

    async renewLicense(id: string, dto: RenewLicenseDto, adminId: string) {
        const institution = await this.findOne(id);

        // Lisans süresi hâlâ devam ediyorsa yeni ay sayısı mevcut bitiş tarihine eklenir
        // (erken yenilemede kalan süre kaybolmaz); süresi dolmuş veya hiç yoksa bugünden başlar.
        const baseDate =
            institution.licenseExpiresAt && institution.licenseExpiresAt > new Date()
                ? institution.licenseExpiresAt
                : new Date();

        const newExpiresAt = new Date(baseDate);
        newExpiresAt.setMonth(newExpiresAt.getMonth() + dto.months);

        const updated = await this.institutionsRepository.renewLicense(id, {
            newExpiresAt,
            amount: dto.amountPaid,
            months: dto.months,
            note: dto.note,
            recordedByAdminId: adminId,
        });

        await this.auditLog.record({
            action: 'LICENSE_RENEWED',
            actorUserId: adminId,
            actorRole: 'ADMIN',
            institutionId: id,
            targetType: 'Institution',
            targetId: id,
            metadata: { months: dto.months, amountPaid: dto.amountPaid, newExpiresAt: newExpiresAt.toISOString() },
        });

        return updated;
    }

    async getLicenseHistory(id: string) {
        await this.findOne(id);
        return this.institutionsRepository.getLicenseHistory(id);
    }
}