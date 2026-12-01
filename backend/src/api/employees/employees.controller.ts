/**
 * @file employees.controller.ts
 * @description Controller handling employee routes, dashboard stats, assignments, and profile updates.
 */

import { Controller, Get, Post, Body, Patch, Delete, Param, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuditLogService } from '../common/audit/audit-log.service';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('employees')
@UseGuards(AuthGuard, RolesGuard)
export class EmployeesController {
    constructor(
        private readonly employeesService: EmployeesService,
        private readonly auditLog: AuditLogService,
    ) { }

    /**
     * ÇALIŞAN rolü yalnızca KENDİ kaydına erişebilir. Daha önce aynı kurumdaki herhangi bir
     * çalışan, meslektaşlarının profilini (şifre/e-posta dahil) değiştirebiliyordu.
     */
    private assertSelfIfEmployee(req: AuthenticatedRequest, targetId: string): void {
        if (req.user.role === 'EMPLOYEE' && req.user.sub !== targetId) {
            throw new ForbiddenException('Sadece kendi profilinize erişebilirsiniz.');
        }
    }

    private resolveInstitutionId(req: AuthenticatedRequest): string {
        // DÜZELTME: req.user.sub'a (kullanıcının kendi ID'si) sessizce düşmek, auth.service.ts'deki
        // eski hatayla birleşince yanlış bir kurum ID'siyle veritabanı FK hatasına yol açıyordu.
        // Artık institutionId eksikse (örn. kurumla ilişkilendirilmemiş bir hesap) net bir hata fırlatılır.
        if (!req.user.institutionId) {
            throw new ForbiddenException('Hesabınız bir kuruma bağlı değil. Lütfen yöneticinizle iletişime geçin.');
        }
        return req.user.institutionId;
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
    async create(@Body() createEmployeeDto: CreateEmployeeDto, @Req() req: AuthenticatedRequest) {
        const employee = await this.employeesService.create(createEmployeeDto, this.resolveInstitutionId(req));
        await this.auditLog.record({
            action: 'EMPLOYEE_CREATED',
            actorUserId: req.user.sub,
            actorRole: req.user.role,
            institutionId: req.user.institutionId,
            targetType: 'User',
            targetId: employee.id,
        });
        // Parola hash'i dahil tüm kullanıcı kaydı istemciye dönmesin.
        const { password: _password, ...safeEmployee } = employee;
        return safeEmployee;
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
        this.assertSelfIfEmployee(req, id);
        return this.employeesService.findOne(id, this.resolveInstitutionId(req));
    }

    @Patch(':id')
    @Roles('INSTITUTION', 'EMPLOYEE')
    update(
        @Param('id') id: string,
        @Body() updateEmployeeDto: UpdateEmployeeDto,
        @Req() req: AuthenticatedRequest,
    ) {
        this.assertSelfIfEmployee(req, id);
        return this.employeesService.update(id, updateEmployeeDto, this.resolveInstitutionId(req), req.user.role);
    }

    @Delete(':id')
    @Roles('INSTITUTION')
    async remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
        await this.employeesService.remove(id, this.resolveInstitutionId(req));
        await this.auditLog.record({
            action: 'EMPLOYEE_DELETED',
            actorUserId: req.user.sub,
            actorRole: req.user.role,
            institutionId: req.user.institutionId,
            targetType: 'User',
            targetId: id,
        });
        return { success: true };
    }
}