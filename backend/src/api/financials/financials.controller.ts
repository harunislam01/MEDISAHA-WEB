import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { FinancialsService } from './financials.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { AuthenticatedRequest } from '../common/types/authenticated-request.interface';

@UseGuards(AuthGuard)
@Controller('financials')
export class FinancialsController {
    constructor(private readonly financialsService: FinancialsService) { }

    @Post()
    async createTransaction(@Req() req: AuthenticatedRequest, @Body() dto: CreateTransactionDto) {
        const institutionId = req.user.institutionId;
        return this.financialsService.createTransaction(institutionId, dto);
    }

    @Get()
    async getTransactions(@Req() req: AuthenticatedRequest) {
        const institutionId = req.user.institutionId;
        return this.financialsService.getTransactions(institutionId);
    }

    @Get('summary')
    async getSummary(@Req() req: AuthenticatedRequest) {
        const institutionId = req.user.institutionId;
        return this.financialsService.getFinancialSummary(institutionId);
    }
}