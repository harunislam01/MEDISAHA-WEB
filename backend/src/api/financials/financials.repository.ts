/**
 * @file financials.repository.ts
 * @description Data access layer for financial transactions and aggregated summary calculations.
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import type { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class FinancialsRepository {
    constructor(private readonly prisma: PrismaService) { }

    async create(institutionId: string, data: CreateTransactionDto) {
        return this.prisma.transaction.create({
            data: {
                title: data.title,
                amount: data.amount,
                type: data.type,
                description: data.description,
                institutionId,
                date: new Date(data.date),
            },
        });
    }

    async findAll(institutionId: string) {
        return this.prisma.transaction.findMany({
            where: { institutionId },
            orderBy: { date: 'desc' },
        });
    }

    async getSummary(institutionId: string) {
        const transactions = await this.prisma.transaction.groupBy({
            by: ['type'],
            where: { institutionId },
            _sum: { amount: true },
        });

        let totalIncome = 0;
        let totalExpense = 0;

        transactions.forEach((t) => {
            if (t.type === 'INCOME') totalIncome = t._sum.amount || 0;
            if (t.type === 'EXPENSE') totalExpense = t._sum.amount || 0;
        });

        return {
            totalIncome,
            totalExpense,
            netBalance: totalIncome - totalExpense,
        };
    }
}