/**
 * @file institutions.controller.ts
 * @description Controller for admin operations on institutions and public institution queries.
 */

import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { InstitutionsService } from './institutions.service';
import { CreateInstitutionDto, UpdateInstitutionDto, RenewLicenseDto } from './dto/institutions.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@Controller('institutions')
export class InstitutionsController {
    constructor(private readonly institutionsService: InstitutionsService) { }

    // Herkese açık uç nokta: yalnızca kurumun adı/şehri döner. Önceden tüm kurum kayıtlarını
    // (telefon, adres, lisans ücreti, kullanıcı e-postaları) kimlik doğrulaması olmadan döndürüyordu.
    @Get('public')
    findPublic() {
        return this.institutionsService.findPublic();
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

    // YENİ: LİSANS SİSTEMİ
    // Ödeme sonrası admin tarafından lisans süresini uzatan ve kurumu otomatik olarak
    // tekrar aktif eden uç nokta. Gerçek bir ödeme ağ geçidi (iyzico vb.) entegrasyonu
    // bu projenin kapsamı dışında bırakılmıştır; burada admin, ödemenin alındığını
    // (banka havalesi, elden vb.) manuel olarak onaylayarak lisansı yeniler. Bu, kart
    // bilgisi işlemeyen küçük ölçekli B2B yazılımlarda yaygın bir ara çözümdür.
    @Patch(':id/license/renew')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMIN')
    renewLicense(
        @Param('id') id: string,
        @Body() renewLicenseDto: RenewLicenseDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.institutionsService.renewLicense(id, renewLicenseDto, req.user.sub);
    }

    @Get(':id/license/history')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMIN')
    getLicenseHistory(@Param('id') id: string) {
        return this.institutionsService.getLicenseHistory(id);
    }
}