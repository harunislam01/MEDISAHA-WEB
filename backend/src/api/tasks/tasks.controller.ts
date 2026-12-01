/**
 * @file tasks.controller.ts
 * @description HTTP Controller for task lifecycle operations, assignment, and status updates.
 */

import { Controller, Get, Post, Body, Req, UseGuards, Patch, Param, ForbiddenException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuditLogService } from '../common/audit/audit-log.service';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('tasks')
@UseGuards(AuthGuard, RolesGuard)
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly auditLog: AuditLogService,
  ) { }

  private resolveInstitutionId(req: AuthenticatedRequest): string {
    if (!req.user.institutionId) {
      throw new ForbiddenException('Hesabınız bir kuruma bağlı değil. Lütfen yöneticinizle iletişime geçin.');
    }
    return req.user.institutionId;
  }

  @Post()
  @Roles('INSTITUTION')
  async create(@Req() req: AuthenticatedRequest, @Body() createTaskDto: CreateTaskDto) {
    const institutionId = this.resolveInstitutionId(req);
    const task = await this.tasksService.create(institutionId, createTaskDto);
    await this.auditLog.record({
      action: 'TASK_CREATED',
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      institutionId,
      targetType: 'Task',
      targetId: task.id,
      metadata: { serviceType: task.serviceType },
    });
    return task;
  }

  @Get()
  @Roles('INSTITUTION')
  findAll(@Req() req: AuthenticatedRequest) {
    return this.tasksService.findAll(this.resolveInstitutionId(req));
  }

  // NOT: Sabit yollar (my-tasks, employee/:id) parametreli ':id/...' yollarından önce tanımlanır.
  @Get('my-tasks')
  @Roles('EMPLOYEE')
  async getMyTasks(@Req() req: AuthenticatedRequest) {
    return this.tasksService.getTasksByEmployeeId(req.user.sub);
  }

  @Get('employee/:employeeId')
  @Roles('INSTITUTION', 'EMPLOYEE')
  async getTasksByEmployee(@Param('employeeId') employeeId: string, @Req() req: AuthenticatedRequest) {
    // Çalışan sadece kendi görevlerini görebilir; kurum sadece kendi çalışanlarının görevlerini görebilir.
    if (req.user.role === 'EMPLOYEE') {
      if (employeeId !== req.user.sub) {
        throw new ForbiddenException('Sadece kendi görevlerinizi görüntüleyebilirsiniz.');
      }
      return this.tasksService.getTasksByEmployeeId(employeeId);
    }
    return this.tasksService.getTasksByEmployeeForInstitution(employeeId, this.resolveInstitutionId(req));
  }

  @Patch(':id/assign')
  @Roles('INSTITUTION')
  async assignEmployeeToTask(
    @Param('id') taskId: string,
    @Body() dto: AssignTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const institutionId = this.resolveInstitutionId(req);
    const task = await this.tasksService.assignTask(taskId, dto.employeeId, institutionId);
    await this.auditLog.record({
      action: 'TASK_ASSIGNED',
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      institutionId,
      targetType: 'Task',
      targetId: taskId,
      metadata: { employeeId: dto.employeeId },
    });
    return task;
  }

  @Patch(':id/status')
  @Roles('EMPLOYEE')
  async updateTaskStatus(
    @Param('id') id: string,
    @Body() dto: UpdateTaskStatusDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const task = await this.tasksService.updateTaskStatus(id, dto.status, req.user.sub);
    await this.auditLog.record({
      action: 'TASK_STATUS_CHANGED',
      actorUserId: req.user.sub,
      actorRole: req.user.role,
      institutionId: req.user.institutionId,
      targetType: 'Task',
      targetId: id,
      metadata: { status: dto.status },
    });
    return task;
  }
}
