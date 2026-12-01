/**
 * @file tasks.service.spec.ts
 * @description Görev servisinin kurum izolasyonu (çok kiracılı güvenlik) kurallarını doğrular.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksRepository } from './tasks.repository';

describe('TasksService', () => {
    let service: TasksService;
    let repository: Record<string, jest.Mock>;

    beforeEach(async () => {
        repository = {
            create: jest.fn(),
            findAll: jest.fn(),
            findPatientInInstitution: jest.fn(),
            findEmployeeInInstitution: jest.fn(),
            findByIdInInstitution: jest.fn(),
            findByIdForEmployee: jest.fn(),
            assignEmployee: jest.fn(),
            findTasksByEmployeeId: jest.fn(),
            updateTaskStatus: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [TasksService, { provide: TasksRepository, useValue: repository }],
        }).compile();

        service = module.get(TasksService);
    });

    it('başka kurumun hastası için görev oluşturmayı reddeder', async () => {
        repository.findPatientInInstitution.mockResolvedValue(null);
        await expect(
            service.create('inst-1', { date: '2026-10-12', time: '10:00', patientId: 'p-x' }),
        ).rejects.toThrow(NotFoundException);
        expect(repository.create).not.toHaveBeenCalled();
    });

    it('geçersiz tarihte görev oluşturmayı reddeder', async () => {
        await expect(
            service.create('inst-1', { date: 'gecersiz', time: '10:00', patientId: 'p-1' }),
        ).rejects.toThrow(BadRequestException);
    });

    it('başka kurumun görevine atama yapılmasını reddeder', async () => {
        repository.findByIdInInstitution.mockResolvedValue(null);
        await expect(service.assignTask('t-x', 'e-1', 'inst-1')).rejects.toThrow(NotFoundException);
        expect(repository.assignEmployee).not.toHaveBeenCalled();
    });

    it('başka kurumun çalışanının atanmasını reddeder', async () => {
        repository.findByIdInInstitution.mockResolvedValue({ id: 't-1', status: 'PENDING' });
        repository.findEmployeeInInstitution.mockResolvedValue(null);
        await expect(service.assignTask('t-1', 'e-x', 'inst-1')).rejects.toThrow(NotFoundException);
    });

    it('çalışan, kendisine atanmamış görevin durumunu değiştiremez', async () => {
        repository.findByIdForEmployee.mockResolvedValue(null);
        await expect(service.updateTaskStatus('t-1', 'COMPLETED' as any, 'e-1')).rejects.toThrow(NotFoundException);
        expect(repository.updateTaskStatus).not.toHaveBeenCalled();
    });

    it('tamamlanmış görevin durumu değiştirilemez', async () => {
        repository.findByIdForEmployee.mockResolvedValue({ id: 't-1', status: 'COMPLETED' });
        await expect(service.updateTaskStatus('t-1', 'PENDING' as any, 'e-1')).rejects.toThrow(BadRequestException);
    });
});
