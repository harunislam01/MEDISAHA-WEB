import { Injectable } from '@nestjs/common';
import { FinancialsRepository } from './financials.repository';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class FinancialsService {
    constructor(private readonly financialsRepository: FinancialsRepository) { }

    async createTransaction(institutionId: string, dto: CreateTransactionDto) {
        return this.financialsRepository.create(institutionId, dto);
    }

    async getTransactions(institutionId: string) {
        return this.financialsRepository.findAll(institutionId);
    }

    async getFinancialSummary(institutionId: string) {
        return this.financialsRepository.getSummary(institutionId);
    }
}