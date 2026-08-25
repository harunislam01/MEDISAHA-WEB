/**
 * @file financials.controller.ts
 * @description HTTP Controller for handling institution financial records and balance summaries.
 */

import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { FinancialsService } from './financials.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import type { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@UseGuards(AuthGuard)
@Controller('financials')
export class FinancialsController {
    constructor(private readonly financialsService: FinancialsService) { }

    private resolveInstitutionId(req: AuthenticatedRequest): string {
        return req.user.institutionId || req.user.sub;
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