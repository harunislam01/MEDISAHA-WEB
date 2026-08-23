import { Controller, Post, Body, Req, UseGuards, Get, Query, Param, Patch, Delete } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthenticatedRequest } from '../common/types/authenticated-request.interface';


@Controller('patients')
@UseGuards(AuthGuard, RolesGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) { }

  @Post()
  @Roles('INSTITUTION')
  create(@Body() createPatientDto: CreatePatientDto, @Req() req: AuthenticatedRequest) {
    const institutionId = req.user.institutionId;
    return this.patientsService.create(createPatientDto, institutionId);
  }

  @Get()
  @Roles('INSTITUTION')
  findAll(@Req() req: AuthenticatedRequest, @Query('search') search?: string) {
    const institutionId = req.user.institutionId || req.user.sub;
    return this.patientsService.findAll(institutionId, search);
  }

  @Get(':id')
  @Roles('INSTITUTION')
  findOne(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    const institutionId = req.user.institutionId || req.user.sub;
    return this.patientsService.findOne(institutionId, id);
  }

  @Patch(':id')
  @Roles('INSTITUTION')
  update(@Param('id') id: string, @Body() updatePatientDto: UpdatePatientDto, @Req() req: AuthenticatedRequest) {
    const institutionId = req.user.institutionId;
    return this.patientsService.update(id, updatePatientDto, institutionId);
  }

  // SİLME UÇ NOKTASI
  @Delete(':id')
  @Roles('INSTITUTION') // Sadece kurumlar silebilir
  async remove(@Param('id') id: string) {
    return this.patientsService.delete(id);
  }

}