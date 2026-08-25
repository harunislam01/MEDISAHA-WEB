/**
 * @file institutions.controller.ts
 * @description Controller for admin operations on institutions and public institution queries.
 */

import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { InstitutionsService } from './institutions.service';
import { CreateInstitutionDto, UpdateInstitutionDto } from './dto/institutions.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('institutions')
export class InstitutionsController {
    constructor(private readonly institutionsService: InstitutionsService) { }

    @Get('public')
    findPublic() {
        return this.institutionsService.findAll();
    }

    @Post()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMIN')
    create(@Body() createInstitutionDto: CreateInstitutionDto) {
        return this.institutionsService.create(createInstitutionDto);
    }

    @Get()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMIN')
    findAll() {
        return this.institutionsService.findAll();
    }

    @Get(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMIN')
    findOne(@Param('id') id: string) {
        return this.institutionsService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMIN')
    update(@Param('id') id: string, @Body() updateInstitutionDto: UpdateInstitutionDto) {
        return this.institutionsService.update(id, updateInstitutionDto);
    }

    @Delete(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMIN')
    remove(@Param('id') id: string) {
        return this.institutionsService.remove(id);
    }
}