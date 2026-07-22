import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';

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
                status: 'IN_PROGRESS',
            },
        });
    }
}