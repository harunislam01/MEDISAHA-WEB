import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';

@Injectable()
export class EmployeesRepository {
    constructor(private readonly prisma: PrismaService) { }

    async getDashboardStats(institutionId: string) {
        const [totalEmployees, totalPatients, pendingTasks, completedTasks] = await Promise.all([
            this.prisma.user.count({ where: { institutionId, role: 'EMPLOYEE', isActive: true } }),
            this.prisma.patient.count({ where: { institutionId, isActive: true } }),
            this.prisma.task.count({ where: { institutionId, status: 'PENDING' } }),
            this.prisma.task.count({ where: { institutionId, status: 'COMPLETED' } })
        ]);

        return { totalEmployees, totalPatients, pendingTasks, completedTasks };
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
                institutionId,
                isActive: true,
            },
            select: { id: true, email: true, role: true, isActive: true, createdAt: true },
        });
    }

    async findAllByInstitution(institutionId: string) {
        return this.prisma.user.findMany({
            where: { institutionId, role: 'EMPLOYEE' },
            // name: true eklendi!
            select: { id: true, email: true, name: true, isActive: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string, institutionId: string) {
        return this.prisma.user.findFirst({
            where: { id, institutionId, role: 'EMPLOYEE' },
            select: { id: true, email: true, isActive: true, createdAt: true },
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
            select: { id: true, email: true, isActive: true, updatedAt: true },
        });
    }

    async findUnassigned() {
        return this.prisma.user.findMany({
            where: { role: 'EMPLOYEE', institutionId: null, isActive: true },
            select: { id: true, email: true, name: true },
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
}