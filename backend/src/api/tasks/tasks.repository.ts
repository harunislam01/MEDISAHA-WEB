import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskStatus } from '@prisma/client';

@Injectable()
export class TasksRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(institutionId: string, taskDate: Date, createTaskDto: CreateTaskDto) {
        return this.prisma.task.create({
            data: {
                date: taskDate,
                time: createTaskDto.time,
                description: createTaskDto.description,
                patientId: createTaskDto.patientId,
                institutionId: institutionId,
                status: TaskStatus.PENDING,
            },
        });
    }

    async findAll(institutionId: string) {
        return this.prisma.task.findMany({
            where: { institutionId },
            include: {
                patient: { select: { name: true, identityNo: true } },
                // email: true eklendi!
                employee: { select: { name: true, email: true } },
            },
            orderBy: [{ date: 'asc' }, { time: 'asc' }],
        });
    }

    async assignEmployee(taskId: string, employeeId: string) {
        return this.prisma.task.update({
            where: { id: taskId },
            data: {
                employeeId: employeeId,
                status: 'PENDING',
            },
        });
    }



    // Çalışana ait görevleri getirme
    async findTasksByEmployeeId(employeeId: string) {
        return this.prisma.task.findMany({
            where: { employeeId },
            include: { patient: true }, // Hasta detayını da çekiyoruz
            orderBy: { date: 'asc' }
        });
    }

    // Görev durumu güncelleme
    async updateTaskStatus(id: string, status: TaskStatus) {
        return this.prisma.task.update({
            where: { id },
            data: { status }
        });
    }

    async findByEmployeeId(employeeId: string) {
        return this.prisma.task.findMany({
            where: { employeeId },
            orderBy: { createdAt: 'desc' }
        });
    }

}