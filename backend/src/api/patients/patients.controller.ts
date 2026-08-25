/**
 * @file patients.controller.ts
 * @description HTTP Controller for patient management, searching, updating, and deletion.
 */

import { Controller, Post, Body, Req, UseGuards, Get, Query, Param, Patch, Delete } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('patients')
@UseGuards(AuthGuard, RolesGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) { }

  private resolveInstitutionId(req: AuthenticatedRequest): string {
    return req.user.institutionId || req.user.sub;
  }

  @Post()
  @Roles('INSTITUTION')
  create(@Body() createPatientDto: CreatePatientDto, @Req() req: AuthenticatedRequest) {
    return this.patientsService.create(createPatientDto, this.resolveInstitutionId(req));
  }

  @Get()
  @Roles('INSTITUTION')
  findAll(@Req() req: AuthenticatedRequest, @Query('search') search?: string) {
    return this.patientsService.findAll(this.resolveInstitutionId(req), search);
  }

  @Get(':id')
  @Roles('INSTITUTION')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.patientsService.findOne(this.resolveInstitutionId(req), id);
  }

  @Patch(':id')
  @Roles('INSTITUTION')
  update(@Param('id') id: string, @Body() updatePatientDto: UpdatePatientDto, @Req() req: AuthenticatedRequest) {
    return this.patientsService.update(id, updatePatientDto, this.resolveInstitutionId(req));
  }

  @Delete(':id')
  @Roles('INSTITUTION')
  async remove(@Param('id') id: string) {
    return this.patientsService.delete(id);
  }
}