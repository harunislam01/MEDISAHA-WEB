import { Controller, Get, Post, Body, Req, UseGuards, Patch, Param } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';


@Controller('tasks')
@UseGuards(AuthGuard, RolesGuard)
@Roles('INSTITUTION')
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Post()
  create(@Req() req: any, @Body() createTaskDto: CreateTaskDto) {
    const institutionId = req.user.institutionId || req.user.id;
    return this.tasksService.create(institutionId, createTaskDto);
  }

  @Get()
  findAll(@Req() req: any) {
    const institutionId = req.user.institutionId || req.user.id;
    return this.tasksService.findAll(institutionId);
  }

  // DANISMANIN ISTEDIGI KUSURSUZ REST YAPISI:
  // İşlem URL içine gizlenmez, açıkça rotada ve HTTP metodunda belirtilir.
  @Patch(':id/assign')
  assignEmployeeToTask(@Param('id') taskId: string, @Body('employeeId') employeeId: string) {
    return this.tasksService.assignTask(taskId, employeeId);
  }
}