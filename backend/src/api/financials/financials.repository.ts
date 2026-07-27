import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/database/prisma.service';

@Injectable()
export class FinancialsRepository {
    constructor(private readonly prisma: PrismaService) { }

    // Yeni gelir/gider ekle
    async create(institutionId: string, data: any) {
        return this.prisma.transaction.create({
            data: {
                ...data,
                institutionId,
                date: new Date(data.date), // Gelen string tarihi Date objesine çevir
            },
        });
    }

    // Kurumun tüm işlemlerini listele (Tarihe göre yeniden eskiye)
    async findAll(institutionId: string) {
        return this.prisma.transaction.findMany({
            where: { institutionId },
            orderBy: { date: 'desc' },
        });
    }

    // Dashboard için özet istatistikler (Toplam Gelir, Toplam Gider, Net Durum)
    async getSummary(institutionId: string) {
        const transactions = await this.prisma.transaction.groupBy({
            by: ['type'],
            where: { institutionId },
            _sum: { amount: true },
        });

        let totalIncome = 0;
        let totalExpense = 0;

        transactions.forEach(t => {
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