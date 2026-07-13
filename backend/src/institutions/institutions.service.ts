import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'prisma/prisma.service'; // Projendeki PrismaService yolu
import { CreateInstitutionDto, UpdateInstitutionDto } from './dto/institutions.dto';
import { InstitutionsController } from './institutions.controller';
import * as bcrypt from 'bcrypt';

@Injectable()
export class InstitutionsService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateInstitutionDto) {
        // 1. E-posta ve Kurum adı eşsizlik kontrolü
        const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
        if (existingUser) throw new ConflictException('Bu e-posta adresi sistemde zaten kayıtlı.');

        const existingInst = await this.prisma.institution.findFirst({ where: { name: dto.name } });
        if (existingInst) throw new ConflictException('Bu kurum adı zaten kullanımda.');

        // 2. Şifre güvenliği
        const hashedPassword = await bcrypt.hash(dto.password, 10);

        // 3. Atomik İşlem (Transaction): Biri patlarsa diğeri de iptal olur
        return this.prisma.$transaction(async (tx) => {
            // Önce kuruma ait login kullanıcısını oluşturuyoruz
            const user = await tx.user.create({
                data: {
                    email: dto.email,
                    password: hashedPassword,
                    role: 'INSTITUTION',
                    isActive: true,
                },
            });

            // Oluşan user.id'yi kurumun içine bağlayarak kurumu oluşturuyoruz
            return tx.institution.create({
                data: {
                    name: dto.name,
                    managerName: dto.managerName,
                    phone: dto.phone,
                    address: dto.address,
                    city: dto.city,
                    district: dto.district,
                    users: {
                        connect: { id: user.id }
                    }
                },
                include: {
                    users: {
                        select: { email: true, role: true, isActive: true }
                    }
                }
            });
        });
    }

    async findAll() {
        return this.prisma.institution.findMany({
            include: { users: { select: { email: true, isActive: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string) {
        const institution = await this.prisma.institution.findUnique({
            where: { id },
            include: { users: { select: { email: true, isActive: true } } },
        });
        if (!institution) throw new NotFoundException('Aranan kurum sistemde bulunamadı.');
        return institution;
    }

    async update(id: string, dto: UpdateInstitutionDto) {
        await this.findOne(id);

        return this.prisma.$transaction(async (tx) => {
            // Kurum deaktif edilirse, altındaki tüm kullanıcıları (çalışanları) da deaktif et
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
        await this.findOne(id);
        // Şemada 'onDelete: Cascade' tanımladığımız için kurum silinince altındaki tüm kullanıcılar ve veriler temizlenir.
        return this.prisma.institution.delete({ where: { id } });
    }
}