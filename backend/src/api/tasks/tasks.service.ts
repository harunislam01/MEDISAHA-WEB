/**
 * @file tasks.service.ts
 * @description Business logic for task management, employee assignments, and status updates.
 * Tüm işlemler çağıran kullanıcının kurumuna / kendi görevlerine kısıtlanmıştır (çok kiracılı izolasyon).
 */

import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { TasksRepository } from './tasks.repository';
import type { CreateTaskDto } from './dto/create-task.dto';
import { TaskStatus } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) { }

  async create(institutionId: string, createTaskDto: CreateTaskDto) {
    const taskDate = new Date(createTaskDto.date);
    if (Number.isNaN(taskDate.getTime())) {
      throw new BadRequestException('Geçerli bir tarih giriniz.');
    }

    // Başka bir kurumun hastası için görev oluşturulamaz.
    const patient = await this.tasksRepository.findPatientInInstitution(createTaskDto.patientId, institutionId);
    if (!patient) {
      throw new NotFoundException('Hasta bulunamadı veya kurumunuza ait değil.');
    }
    if (!patient.isActive) {
      throw new BadRequestException('Pasif durumdaki bir hasta için görev oluşturulamaz.');
    }

    return this.tasksRepository.create(institutionId, taskDate, createTaskDto);
  }

  async findAll(institutionId: string) {
    return this.tasksRepository.findAll(institutionId);
  }

  async assignTask(taskId: string, employeeId: string, institutionId: string) {
    if (!employeeId) {
      throw new BadRequestException('Atama için geçerli bir çalışan ID si gereklidir.');
    }

    const task = await this.tasksRepository.findByIdInInstitution(taskId, institutionId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı veya kurumunuza ait değil.');
    }
    if (task.status === TaskStatus.COMPLETED || task.status === TaskStatus.CANCELLED) {
      throw new BadRequestException('Tamamlanmış veya iptal edilmiş bir göreve atama yapılamaz.');
    }

    const employee = await this.tasksRepository.findEmployeeInInstitution(employeeId, institutionId);
    if (!employee) {
      throw new NotFoundException('Çalışan bulunamadı veya kurumunuza ait değil.');
    }
    if (!employee.isActive) {
      throw new BadRequestException('Pasif durumdaki bir çalışana görev atanamaz.');
    }

    return this.tasksRepository.assignEmployee(taskId, employeeId);
  }

  async getTasksByEmployeeId(employeeId: string) {
    return this.tasksRepository.findTasksByEmployeeId(employeeId);
  }

  /** Kurum kullanıcısı için: sadece kendi kurumundaki bir çalışanın görevlerini getirir. */
  async getTasksByEmployeeForInstitution(employeeId: string, institutionId: string) {
    const employee = await this.tasksRepository.findEmployeeInInstitution(employeeId, institutionId);
    if (!employee) {
      throw new NotFoundException('Çalışan bulunamadı veya kurumunuza ait değil.');
    }
    return this.tasksRepository.findTasksByEmployeeId(employeeId);
  }

  /** Çalışan sadece kendisine atanmış görevin durumunu değiştirebilir. */
  async updateTaskStatus(taskId: string, status: TaskStatus, employeeId: string) {
    const task = await this.tasksRepository.findByIdForEmployee(taskId, employeeId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı veya size atanmış değil.');
    }
    if (task.status === TaskStatus.COMPLETED) {
      throw new BadRequestException('Tamamlanmış bir görevin durumu değiştirilemez.');
    }
    return this.tasksRepository.updateTaskStatus(taskId, status);
  }
}
