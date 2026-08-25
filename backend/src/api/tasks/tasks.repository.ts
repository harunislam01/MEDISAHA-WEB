/**
 * @file tasks.repository.ts
 * @description Data access layer for patient visit tasks, employee assignment, and status updates.
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import type { CreateTaskDto } from './dto/create-task.dto';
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
                institutionId,
                status: TaskStatus.PENDING,
            },
        });
    }

    async findAll(institutionId: string) {
        return this.prisma.task.findMany({
            where: { institutionId },
            include: {
                patient: { select: { name: true, identityNo: true } },
                employee: { select: { name: true, email: true } },
            },
            orderBy: [{ date: 'asc' }, { time: 'asc' }],
        });
    }

    async assignEmployee(taskId: string, employeeId: string) {
        return this.prisma.task.update({
            where: { id: taskId },
            data: {
                employeeId,
                status: TaskStatus.PENDING,
            },
        });
    }

    async findTasksByEmployeeId(employeeId: string) {
        return this.prisma.task.findMany({
            where: { employeeId },
            include: { patient: true },
            orderBy: { date: 'asc' },
        });
    }

    async updateTaskStatus(id: string, status: TaskStatus) {
        const updateData: { status: TaskStatus; completedAt?: Date } = { status };
        if (status === TaskStatus.COMPLETED) {
            updateData.completedAt = new Date();
        }

        return this.prisma.task.update({
            where: { id },
            data: updateData,
        });
    }

    async findByEmployeeId(employeeId: string) {
        return this.prisma.task.findMany({
            where: { employeeId },
            orderBy: { createdAt: 'desc' },
        });
    }
}