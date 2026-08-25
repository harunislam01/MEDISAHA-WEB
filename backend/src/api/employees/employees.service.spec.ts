/**
 * @file employees.service.spec.ts
 * @description Unit tests for EmployeesService business rules and 4-hour shift lock.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { EmployeesService } from './employees.service';
import { EmployeesRepository } from './employees.repository';
import { BadRequestException, ConflictException } from '@nestjs/common';

describe('EmployeesService', () => {
    let service: EmployeesService;
    let repository: Partial<Record<keyof EmployeesRepository, jest.Mock>>;

    beforeEach(async () => {
        repository = {
            findUserByEmail: jest.fn(),
            createEmployee: jest.fn(),
            findAllByInstitution: jest.fn(),
            findOne: jest.fn(),
            updateEmployee: jest.fn(),
            getDashboardStats: jest.fn(),
            findUnassigned: jest.fn(),
            findOneAnywhere: jest.fn(),
            assignToInstitution: jest.fn(),
            findPatient: jest.fn(),
            updatePatientStatus: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                EmployeesService,
                { provide: EmployeesRepository, useValue: repository },
            ],
        }).compile();

        service = module.get<EmployeesService>(EmployeesService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('create', () => {
        it('should throw ConflictException if email already exists', async () => {
            repository.findUserByEmail!.mockResolvedValue({ id: 'user-1', email: 'test@medisaha.com' });

            await expect(
                service.create(
                    {
                        email: 'test@medisaha.com',
                        password: 'password123',
                        name: 'Ahmet Yılmaz',
                        phone: '05551112233',
                        identityNo: '12345678901',
                        title: 'Hemşire',
                    },
                    'inst-1',
                ),
            ).rejects.toThrow(ConflictException);
        });
    });

    describe('update shift lock', () => {
        it('should prevent employee from ending shift before 4 hours', async () => {
            const shiftStarted2HoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);

            repository.findOne!.mockResolvedValue({
                id: 'emp-1',
                isOnShift: true,
                shiftStartedAt: shiftStarted2HoursAgo,
            });

            await expect(
                service.update('emp-1', { isOnShift: false }, 'inst-1', 'EMPLOYEE'),
            ).rejects.toThrow(BadRequestException);
        });

        it('should allow employee to end shift after 4 hours', async () => {
            const shiftStarted5HoursAgo = new Date(Date.now() - 5 * 60 * 60 * 1000);

            repository.findOne!.mockResolvedValue({
                id: 'emp-1',
                isOnShift: true,
                shiftStartedAt: shiftStarted5HoursAgo,
            });
            repository.updateEmployee!.mockResolvedValue({ id: 'emp-1', isOnShift: false });

            const result = await service.update('emp-1', { isOnShift: false }, 'inst-1', 'EMPLOYEE');
            expect(result.isOnShift).toBe(false);
        });

        it('should prevent employee from changing their own active status', async () => {
            repository.findOne!.mockResolvedValue({ id: 'emp-1', isOnShift: false, shiftStartedAt: null });

            await expect(
                service.update('emp-1', { isActive: false }, 'inst-1', 'EMPLOYEE'),
            ).rejects.toThrow(BadRequestException);
        });
    });
});
