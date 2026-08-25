/**
 * @file institutions.service.ts
 * @description Business logic for institution onboarding, updates, and user association.
 */

import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InstitutionsRepository } from './institutions.repository';
import type { CreateInstitutionDto, UpdateInstitutionDto } from './dto/institutions.dto';
import * as bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS } from '../common/constants/app.constants';

@Injectable()
export class InstitutionsService {
    constructor(private readonly institutionsRepository: InstitutionsRepository) { }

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
}