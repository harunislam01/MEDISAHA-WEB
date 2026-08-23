import { Controller, Get, Post, Body, Patch, Param, UseGuards, Req } from "@nestjs/common";
import { EmployeesService } from "./employees.service";
import { CreateEmployeeDto, UpdateEmployeeDto } from "./dto/employee.dto";
import { CreatePatientDto } from "../patients/dto/create-patient.dto";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { AuthenticatedRequest } from "../common/types/authenticated-request.interface";

@Controller('employees')
@UseGuards(AuthGuard, RolesGuard)
export class EmployeesController {
    constructor(private readonly employeesService: EmployeesService) { }

    // DİNAMİK OLMAYAN (STATİK) ROTALAR ÖNCE YAZILMALIDIR!

    @Get('dashboard')
    @Roles('INSTITUTION')
    getDashboardStats(@Req() req: AuthenticatedRequest) {
        return this.employeesService.getDashboardStats(req.user.institutionId);
    }

    @Get('patients')
    @Roles('INSTITUTION')
    findAllPatients(@Req() req: AuthenticatedRequest) {
        return this.employeesService.findAllPatients(req.user.institutionId);
    }

    @Post('patients')
    @Roles('INSTITUTION')
    createPatient(@Body() dto: CreatePatientDto, @Req() req: AuthenticatedRequest) {
        return this.employeesService.createPatient(dto, req.user.institutionId);
    }

    @Get('unassigned')
    @Roles('INSTITUTION')
    findUnassigned() {
        return this.employeesService.findUnassigned();
    }

    @Get()
    @Roles('INSTITUTION')
    findAll(@Req() req: AuthenticatedRequest) {
        return this.employeesService.findAll(req.user.institutionId);
    }

    @Post()
    @Roles('INSTITUTION')
    create(@Body() createEmployeeDto: CreateEmployeeDto, @Req() req: AuthenticatedRequest) {
        return this.employeesService.create(createEmployeeDto, req.user.institutionId);
    }

    // DİNAMİK ROTALAR (:id) ALT KISMA YAZILMALIDIR!

    @Patch('patients/:id/toggle')
    @Roles('INSTITUTION')
    togglePatient(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
        return this.employeesService.togglePatientStatus(id, req.user.institutionId);
    }

    // KUSURSUZ REST: İşlem (assign) url query'si yerine yola (path) eklendi ve PATCH kullanıldı.
    @Patch(':id/assign')
    @Roles('INSTITUTION')
    assignToInstitution(@Param('id') employeeId: string, @Req() req: AuthenticatedRequest) {
        return this.employeesService.assignToInstitution(employeeId, req.user.institutionId);
    }

    @Get(':id')
    @Roles('INSTITUTION', 'EMPLOYEE')
    findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
        return this.employeesService.findOne(id, req.user.institutionId);
    }

    @Patch(':id')
    @Roles('INSTITUTION', 'EMPLOYEE') // ÇALIŞANA YETKİ VERİLDİ
    update(
        @Param('id') id: string,
        @Body() updateEmployeeDto: UpdateEmployeeDto,
        @Req() req: AuthenticatedRequest,
    ) {
        // req.user.role BİLGİSİ SERVİSE GÖNDERİLİYOR
        return this.employeesService.update(id, updateEmployeeDto, req.user.institutionId, req.user.role);
    }
}