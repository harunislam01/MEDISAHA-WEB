/**
 * @file financials.controller.ts
 * @description HTTP Controller for handling institution financial records and balance summaries.
 */

import { Controller, Get, Post, Body, UseGuards, Req, ForbiddenException } from '@nestjs/common';
import { FinancialsService } from './financials.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

// Kurumun gelir/gider verisi sadece kurum yetkilisine açıktır. Daha önce sadece AuthGuard vardı;
// bu yüzden kuruma bağlı herhangi bir ÇALIŞAN da finans kayıtlarını okuyup oluşturabiliyordu.
@UseGuards(AuthGuard, RolesGuard)
@Roles('INSTITUTION')
@Controller('financials')
export class FinancialsController {
    constructor(private readonly financialsService: FinancialsService) { }

    private resolveInstitutionId(req: AuthenticatedRequest): string {
        // DÜZELTME: req.user.sub'a (kullanıcının kendi ID'si) sessizce düşmek, auth.service.ts'deki
        // eski hatayla birleşince yanlış bir kurum ID'siyle veritabanı FK hatasına yol açıyordu.
        // Artık institutionId eksikse (örn. kurumla ilişkilendirilmemiş bir hesap) net bir hata fırlatılır.
        if (!req.user.institutionId) {
            throw new ForbiddenException('Hesabınız bir kuruma bağlı değil. Lütfen yöneticinizle iletişime geçin.');
        }
        return req.user.institutionId;
    }

    @Post()
    async createTransaction(@Req() req: AuthenticatedRequest, @Body() dto: CreateTransactionDto) {
        return this.financialsService.createTransaction(this.resolveInstitutionId(req), dto);
    }

    @Get()
    async getTransactions(@Req() req: AuthenticatedRequest) {
        return this.financialsService.getTransactions(this.resolveInstitutionId(req));
    }

    @Get('summary')
    async getSummary(@Req() req: AuthenticatedRequest) {
        return this.financialsService.getFinancialSummary(this.resolveInstitutionId(req));
    }
}