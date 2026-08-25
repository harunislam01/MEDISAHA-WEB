/**
 * @file patients.repository.ts
 * @description Data access layer for patient entities and database transactions.
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import type { Prisma } from '@prisma/client';
import type { CreatePatientDto } from './dto/create-patient.dto';
import type { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsRepository {
    constructor(private readonly prisma: PrismaService) { }

    async findByIdentityNo(identityNo: string) {
        return this.prisma.patient.findFirst({ where: { identityNo } });
    }

    async create(createPatientDto: CreatePatientDto, institutionId: string) {
        return this.prisma.patient.create({
            data: {
                ...createPatientDto,
                institutionId,
            },
        });
    }

    async findAll(institutionId: string, search?: string) {
        const whereClause: Prisma.PatientWhereInput = { institutionId };

        if (search) {
            whereClause.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { identityNo: { contains: search } },
            ];
        }

        return this.prisma.patient.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(institutionId: string, patientId: string) {
        return this.prisma.patient.findFirst({
            where: { id: patientId, institutionId },
            include: {
                tasks: {
                    orderBy: { createdAt: 'desc' },
                    include: { employee: { select: { name: true, role: true } } },
                },
            },
        });
    }

    async update(id: string, updatePatientDto: UpdatePatientDto) {
        return this.prisma.patient.update({
            where: { id },
            data: updatePatientDto,
        });
    }

    async delete(id: string) {
        return this.prisma.$transaction(async (tx) => {
            await tx.task.deleteMany({ where: { patientId: id } });
            return tx.patient.delete({ where: { id } });
        });
    }
}