/**
 * @file tasks.service.ts
 * @description Business logic for task management, employee assignments, and status updates.
 */

import { Injectable, BadRequestException } from '@nestjs/common';
import { TasksRepository } from './tasks.repository';
import type { CreateTaskDto } from './dto/create-task.dto';
import type { TaskStatus } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) { }

  async create(institutionId: string, createTaskDto: CreateTaskDto) {
    const taskDate = new Date(createTaskDto.date);
    return this.tasksRepository.create(institutionId, taskDate, createTaskDto);
  }

  async findAll(institutionId: string) {
    return this.tasksRepository.findAll(institutionId);
  }

  async assignTask(taskId: string, employeeId: string) {
    if (!employeeId) {
      throw new BadRequestException('Atama için geçerli bir çalışan ID si gereklidir.');
    }
    return this.tasksRepository.assignEmployee(taskId, employeeId);
  }

  async getTasksByEmployeeId(employeeId: string) {
    return this.tasksRepository.findTasksByEmployeeId(employeeId);
  }

  async updateTaskStatus(taskId: string, status: TaskStatus) {
    return this.tasksRepository.updateTaskStatus(taskId, status);
  }
}