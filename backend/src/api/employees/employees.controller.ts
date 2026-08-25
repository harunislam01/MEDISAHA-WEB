/**
 * @file employees.controller.ts
 * @description Controller handling employee routes, dashboard stats, assignments, and profile updates.
 */

import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('employees')
@UseGuards(AuthGuard, RolesGuard)
export class EmployeesController {
    constructor(private readonly employeesService: EmployeesService) { }

    private resolveInstitutionId(req: AuthenticatedRequest): string {
        return req.user.institutionId || req.user.sub;
    }

    @Get('dashboard')
    @Roles('INSTITUTION')
    getDashboardStats(@Req() req: AuthenticatedRequest) {
        return this.employeesService.getDashboardStats(this.resolveInstitutionId(req));
    }

    @Get('unassigned')
    @Roles('INSTITUTION')
    findUnassigned() {
        return this.employeesService.findUnassigned();
    }

    @Get()
    @Roles('INSTITUTION')
    findAll(@Req() req: AuthenticatedRequest) {
        return this.employeesService.findAll(this.resolveInstitutionId(req));
    }

    @Post()
    @Roles('INSTITUTION')
    create(@Body() createEmployeeDto: CreateEmployeeDto, @Req() req: AuthenticatedRequest) {
        return this.employeesService.create(createEmployeeDto, this.resolveInstitutionId(req));
    }

    @Patch('patients/:id/toggle')
    @Roles('INSTITUTION')
    togglePatient(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
        return this.employeesService.togglePatientStatus(id, this.resolveInstitutionId(req));
    }

    @Patch(':id/assign')
    @Roles('INSTITUTION')
    assignToInstitution(@Param('id') employeeId: string, @Req() req: AuthenticatedRequest) {
        return this.employeesService.assignToInstitution(employeeId, this.resolveInstitutionId(req));
    }

    @Get(':id')
    @Roles('INSTITUTION', 'EMPLOYEE')
    findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
        return this.employeesService.findOne(id, this.resolveInstitutionId(req));
    }

    @Patch(':id')
    @Roles('INSTITUTION', 'EMPLOYEE')
    update(
        @Param('id') id: string,
        @Body() updateEmployeeDto: UpdateEmployeeDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.employeesService.update(id, updateEmployeeDto, this.resolveInstitutionId(req), req.user.role);
    }
}