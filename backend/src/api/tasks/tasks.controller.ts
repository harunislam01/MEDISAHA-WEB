import { Controller, Get, Post, Body, Req, UseGuards, Patch, Param } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { TaskStatus } from '@prisma/client';
import { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('tasks')
@UseGuards(AuthGuard, RolesGuard) // Guard'lar genel olarak kalsın
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  // SADECE KURUMLAR (INSTITUTION) ERİŞEBİLİR
  @Post()
  @Roles('INSTITUTION')
  create(@Req() req: AuthenticatedRequest, @Body() createTaskDto: CreateTaskDto) {
    const institutionId = req.user.institutionId || req.user.sub;
    return this.tasksService.create(institutionId, createTaskDto);
  }

  // SADECE KURUMLAR (INSTITUTION) ERİŞEBİLİR
  @Get()
  @Roles('INSTITUTION')
  findAll(@Req() req: AuthenticatedRequest) {
    const institutionId = req.user.institutionId || req.user.sub;
    return this.tasksService.findAll(institutionId);
  }

  // SADECE KURUMLAR (INSTITUTION) ERİŞEBİLİR
  @Patch(':id/assign')
  @Roles('INSTITUTION')
  assignEmployeeToTask(@Param('id') taskId: string, @Body('employeeId') employeeId: string) {
    return this.tasksService.assignTask(taskId, employeeId);
  }

  // SADECE ÇALIŞANLAR (EMPLOYEE) ERİŞEBİLİR
  @Get('my-tasks')
  @Roles('EMPLOYEE')
  async getMyTasks(@Req() req: AuthenticatedRequest) {
    return this.tasksService.getTasksByEmployeeId(req.user.sub);
  }

  // SADECE ÇALIŞANLAR (EMPLOYEE) ERİŞEBİLİR
  @Patch(':id/status')
  @Roles('EMPLOYEE')
  async updateTaskStatus(
    @Param('id') id: string,
    @Body('status') status: TaskStatus
  ) {
    return this.tasksService.updateTaskStatus(id, status);
  }

  // SADECE ÇALIŞANLAR (EMPLOYEE) ERİŞEBİLİR
  @Get('employee/:employeeId')
  @Roles('INSTITUTION', 'EMPLOYEE')
  async getTasksByEmployee(@Param('employeeId') employeeId: string) {
    return this.tasksService.getTasksByEmployeeId(employeeId);
  }

}