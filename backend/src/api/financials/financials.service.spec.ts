/**
 * @file financials.service.spec.ts
 * @description Unit tests for FinancialsService transaction management and summary calculations.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { FinancialsService } from './financials.service';
import { FinancialsRepository } from './financials.repository';
import { TransactionType } from '@prisma/client';

describe('FinancialsService', () => {
    let service: FinancialsService;
    let repository: Partial<Record<keyof FinancialsRepository, jest.Mock>>;

    beforeEach(async () => {
        repository = {
            create: jest.fn(),
            findAll: jest.fn(),
            getSummary: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FinancialsService,
                { provide: FinancialsRepository, useValue: repository },
            ],
        }).compile();

        service = module.get<FinancialsService>(FinancialsService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should create a transaction through the repository', async () => {
        const dto = {
            title: 'Hasta Muayene Ücreti',
            amount: 500,
            type: TransactionType.INCOME,
            date: '2026-08-25',
        };

        repository.create!.mockResolvedValue({ id: 'tx-1', ...dto });

        const result = await service.createTransaction('inst-1', dto);
        expect(repository.create).toHaveBeenCalledWith('inst-1', dto);
        expect(result.id).toBe('tx-1');
    });

    it('should calculate and return financial summary', async () => {
        const mockSummary = {
            totalIncome: 10000,
            totalExpense: 4000,
            netBalance: 6000,
        };

        repository.getSummary!.mockResolvedValue(mockSummary);

        const summary = await service.getFinancialSummary('inst-1');
        expect(repository.getSummary).toHaveBeenCalledWith('inst-1');
        expect(summary.netBalance).toBe(6000);
    });
});
