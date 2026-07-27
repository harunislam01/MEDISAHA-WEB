import { Controller, Get, Post, Body, UseGuards, Req } from '@nestjs/common';
import { FinancialsService } from './financials.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { AuthGuard } from '../common/guards/auth.guard';

@UseGuards(AuthGuard)
@Controller('financials')
export class FinancialsController {
    constructor(private readonly financialsService: FinancialsService) { }

    @Post()
    async createTransaction(@Req() req: any, @Body() dto: CreateTransactionDto) {
        // Jwt guard'dan gelen kullanıcının kurum ID'sini alıyoruz
        const institutionId = req.user.institutionId;
        return this.financialsService.createTransaction(institutionId, dto);
    }

    @Get()
    async getTransactions(@Req() req: any) {
        const institutionId = req.user.institutionId;
        return this.financialsService.getTransactions(institutionId);
    }

    @Get('summary')
    async getSummary(@Req() req: any) {
        const institutionId = req.user.institutionId;
        return this.financialsService.getFinancialSummary(institutionId);
    }
}