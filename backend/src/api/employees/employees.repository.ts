import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';

@Injectable()
export class EmployeesRepository {
    constructor(private readonly prisma: PrismaService) { }

    async getDashboardStats(institutionId: string) {
        const [totalEmployees, onShiftEmployees, totalPatients, pendingTasks, completedTasks] = await Promise.all([
            this.prisma.user.count({ where: { institutionId, role: 'EMPLOYEE', isActive: true } }),
            // Şu an Mesaide (Sahada) Olan Çalışanlar
            this.prisma.user.count({ where: { institutionId, role: 'EMPLOYEE', isActive: true, isOnShift: true } }),
            this.prisma.patient.count({ where: { institutionId, isActive: true } }),
            this.prisma.task.count({ where: { institutionId, status: 'PENDING' } }),
            this.prisma.task.count({ where: { institutionId, status: 'COMPLETED' } })
        ]);

        return { totalEmployees, onShiftEmployees, totalPatients, pendingTasks, completedTasks };
    }

    async findUserByEmail(email: string) {
        return this.prisma.user.findUnique({ where: { email } });
    }

    async createEmployee(dto: CreateEmployeeDto, hashedPassword: string, institutionId: string) {
        return this.prisma.user.create({
            data: {
                email: dto.email,
                password: hashedPassword,
                role: 'EMPLOYEE',
                institutionId: institutionId,
                name: dto.name,
                phone: dto.phone,
                identityNo: dto.identityNo,
                title: dto.title
            }
        });
    }

    async findAllByInstitution(institutionId: string) {
        return this.prisma.user.findMany({
            where: { institutionId, role: 'EMPLOYEE' },
            // ÇÖZÜM BURADA: Ekranda görünmesi gereken tüm alanları select içine ekledik.
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                identityNo: true,
                title: true,
                isActive: true,
                isOnShift: true,         // EKLENDİ
                shiftStartedAt: true,    // EKLENDİ
                createdAt: true,
                lastLatitude: true,
                lastLocationAt: true,
                lastLongitude: true
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string, institutionId: string) {
        return this.prisma.user.findFirst({
            where: { id, institutionId, role: 'EMPLOYEE' },
            // ÇÖZÜM BURADA: Tekil veri çekerken de tüm detayları getiriyoruz.
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                identityNo: true,
                title: true,
                isActive: true,
                isOnShift: true,         // EKLENDİ
                shiftStartedAt: true,    // EKLENDİ
                createdAt: true
            },
        });
    }

    async findOneAnywhere(id: string) {
        return this.prisma.user.findFirst({
            where: { id, role: 'EMPLOYEE' },
        });
    }

    async updateEmployee(id: string, data: any) {
        return this.prisma.user.update({
            where: { id },
            data,
            // ÇÖZÜM BURADA: Güncelleme işlemi bittikten sonra frontend'e geri dönen cevaba yeni alanları ekledik.
            select: {
                id: true,
                email: true,
                name: true,
                phone: true,
                identityNo: true,
                title: true,
                isActive: true,
                isOnShift: true,
                shiftStartedAt: true,
                lastLatitude: true,
                lastLongitude: true,
                lastLocationAt: true,
                updatedAt: true
            },
        });
    }

    async findUnassigned() {
        return this.prisma.user.findMany({
            where: { role: 'EMPLOYEE', institutionId: null, isActive: true },
            select: { id: true, email: true, name: true, title: true },
        });
    }

    async assignToInstitution(employeeId: string, institutionId: string) {
        return this.prisma.user.update({
            where: { id: employeeId },
            data: { institutionId },
            select: { id: true, email: true, institutionId: true },
        });
    }

    async findPatient(id: string, institutionId: string) {
        return this.prisma.user.findFirst({
            where: { id, institutionId, role: 'PATIENT' },
        });
    }

    async updatePatientStatus(id: string, isActive: boolean) {
        return this.prisma.user.update({
            where: { id },
            data: { isActive },
            select: { id: true, email: true, isActive: true, updatedAt: true }
        });
    }


    // Çalışanı veritabanından silme
    async deleteEmployee(id: string) {
        return this.prisma.user.delete({
            where: { id },
        });
    }

}