/**
 * @file financials.service.ts
 * @description Business logic for recording transactions and retrieving financial summaries.
 */

import { Injectable } from '@nestjs/common';
import { FinancialsRepository } from './financials.repository';
import type { CreateTransactionDto } from './dto/create-transaction.dto';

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