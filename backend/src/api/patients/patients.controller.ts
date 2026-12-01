/**
 * @file patients.controller.ts
 * @description HTTP Controller for patient management, searching, updating, and deletion.
 */

import { Controller, Post, Body, Req, UseGuards, Get, Query, Param, Patch, Delete, ForbiddenException } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuditLogService } from '../common/audit/audit-log.service';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('patients')
@UseGuards(AuthGuard, RolesGuard)
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
    private readonly auditLog: AuditLogService,
  ) { }

  private resolveInstitutionId(req: AuthenticatedRequest): string {
    // DÜZELTME: req.user.sub'a (kullanıcının kendi ID'si) sessizce düşmek, auth.service.ts'deki
    // eski hatayla birleşince yanlış bir kurum ID'siyle veritabanı FK hatasına yol açıyordu.
    // Artık institutionId eksikse (örn. kurumla ilişkilendirilmemiş bir hesap) net bir hata fırlatılır.
    if (!req.user.institutionId) {
      throw new ForbiddenException('Hesabınız bir kuruma bağlı değil. Lütfen yöneticinizle iletişime geçin.');
    }
    return req.user.institutionId;
  }

  // Sağlık verisi (KVKK özel nitelikli kişisel veri) üzerindeki işlemler denetim kaydına yazılır.
  private async audit(req: AuthenticatedRequest, action: string, patientId: string) {
    await this.auditLog.record({
      action,
      actorUserId: req.user.sub,
      actorEmail: req.user.email,
      actorRole: req.user.role,
      institutionId: req.user.institutionId,
      targetType: 'Patient',
      targetId: patientId,
    });
  }

  @Post()
  @Roles('INSTITUTION')
  async create(@Body() createPatientDto: CreatePatientDto, @Req() req: AuthenticatedRequest) {
    const patient = await this.patientsService.create(createPatientDto, this.resolveInstitutionId(req));
    await this.audit(req, 'PATIENT_CREATED', patient.id);
    return patient;
  }

  @Get()
  @Roles('INSTITUTION')
  findAll(@Req() req: AuthenticatedRequest, @Query('search') search?: string) {
    return this.patientsService.findAll(this.resolveInstitutionId(req), search);
  }

  @Get(':id')
  @Roles('INSTITUTION')
  async findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    const patient = await this.patientsService.findOne(this.resolveInstitutionId(req), id);
    await this.audit(req, 'PATIENT_VIEWED', id);
    return patient;
  }

  @Patch(':id')
  @Roles('INSTITUTION')
  async update(@Param('id') id: string, @Body() updatePatientDto: UpdatePatientDto, @Req() req: AuthenticatedRequest) {
    const patient = await this.patientsService.update(id, updatePatientDto, this.resolveInstitutionId(req));
    await this.audit(req, 'PATIENT_UPDATED', id);
    return patient;
  }

  @Delete(':id')
  @Roles('INSTITUTION')
  async remove(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    const result = await this.patientsService.delete(id, this.resolveInstitutionId(req));
    await this.audit(req, 'PATIENT_DELETED', id);
    return result;
  }
}