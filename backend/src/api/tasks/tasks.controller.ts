/**
 * @file tasks.controller.ts
 * @description HTTP Controller for task lifecycle operations, assignment, and status updates.
 */

import { Controller, Get, Post, Body, Req, UseGuards, Patch, Param } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { TaskStatus } from '@prisma/client';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('tasks')
@UseGuards(AuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  private resolveInstitutionId(req: AuthenticatedRequest): string {
    return req.user.institutionId || req.user.sub;
  }

  @Post()
  @Roles('INSTITUTION')
  create(@Req() req: AuthenticatedRequest, @Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(this.resolveInstitutionId(req), createTaskDto);
  }

  @Get()
  @Roles('INSTITUTION')
  findAll(@Req() req: AuthenticatedRequest) {
    return this.tasksService.findAll(this.resolveInstitutionId(req));
  }

  @Patch(':id/assign')
  @Roles('INSTITUTION')
  assignEmployeeToTask(@Param('id') taskId: string, @Body('employeeId') employeeId: string) {
    return this.tasksService.assignTask(taskId, employeeId);
  }

  @Get('my-tasks')
  @Roles('EMPLOYEE')
  async getMyTasks(@Req() req: AuthenticatedRequest) {
    return this.tasksService.getTasksByEmployeeId(req.user.sub);
  }

  @Patch(':id/status')
  @Roles('EMPLOYEE')
  async updateTaskStatus(
    @Param('id') id: string,
    @Body('status') status: TaskStatus,
  ) {
    return this.tasksService.updateTaskStatus(id, status);
  }

  @Get('employee/:employeeId')
  @Roles('INSTITUTION', 'EMPLOYEE')
  async getTasksByEmployee(@Param('employeeId') employeeId: string) {
    return this.tasksService.getTasksByEmployeeId(employeeId);
  }
}