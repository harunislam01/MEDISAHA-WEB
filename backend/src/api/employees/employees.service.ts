/**
 * @file employees.service.ts
 * @description Business logic for employee operations, shift duration checks, and profile management.
 */

import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { EmployeesRepository } from './employees.repository';
import type { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import type { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { BCRYPT_SALT_ROUNDS, MIN_SHIFT_DURATION_HOURS } from '../common/constants/app.constants';

@Injectable()
export class EmployeesService {
    constructor(private readonly employeesRepository: EmployeesRepository) { }

    async getDashboardStats(institutionId: string) {
        return this.employeesRepository.getDashboardStats(institutionId);
    }

    async create(dto: CreateEmployeeDto, institutionId: string) {
        const existingUser = await this.employeesRepository.findUserByEmail(dto.email);
        if (existingUser) {
            throw new ConflictException('Bu e-posta adresi sistemde zaten kayıtlı.');
        }

        const hashedPassword = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);
        return this.employeesRepository.createEmployee(dto, hashedPassword, institutionId);
    }

    async findAll(institutionId: string) {
        return this.employeesRepository.findAllByInstitution(institutionId);
    }

    async findOne(id: string, institutionId: string) {
        const employee = await this.employeesRepository.findOne(id, institutionId);
        if (!employee) {
            throw new NotFoundException('Çalışan bulunamadı veya bu işlem için yetkiniz yok.');
        }
        return employee;
    }

    async update(id: string, dto: UpdateEmployeeDto, institutionId: string, role?: string) {
        const employee = await this.findOne(id, institutionId);
        const updateData: Prisma.UserUpdateInput = {};

        await this.handleEmailUpdate(id, dto.email, updateData);
        await this.handlePasswordUpdate(dto.password, updateData);
        this.handleAccountStatus(dto.isActive, role, updateData);
        this.handleShiftStatus(dto.isOnShift, employee, role, updateData);
        this.mapProfileFields(dto, updateData);

        return this.employeesRepository.updateEmployee(id, updateData);
    }

    private async handleEmailUpdate(id: string, email: string | undefined, updateData: Prisma.UserUpdateInput) {
        if (!email) return;
        const existingUser = await this.employeesRepository.findUserByEmail(email);
        if (existingUser && existingUser.id !== id) {
            throw new ConflictException('Bu e-posta adresi başka bir kullanıcı tarafından kullanılıyor.');
        }
        updateData.email = email;
    }

    private async handlePasswordUpdate(password: string | undefined, updateData: Prisma.UserUpdateInput) {
        if (!password) return;
        updateData.password = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    }

    private handleAccountStatus(isActive: boolean | undefined, role: string | undefined, updateData: Prisma.UserUpdateInput) {
        if (isActive === undefined) return;
        if (role === 'EMPLOYEE') {
            throw new BadRequestException('Kendi hesap durumunuzu değiştiremezsiniz.');
        }
        updateData.isActive = isActive;
    }

    private handleShiftStatus(
        requestedShift: boolean | undefined,
        currentEmployee: { isOnShift: boolean; shiftStartedAt: Date | null },
        role: string | undefined,
        updateData: Prisma.UserUpdateInput,
    ) {
        if (requestedShift === undefined) return;

        if (requestedShift === true && !currentEmployee.isOnShift) {
            updateData.isOnShift = true;
            updateData.shiftStartedAt = new Date();
        } else if (requestedShift === false && currentEmployee.isOnShift) {
            this.validateMinimumShiftDuration(currentEmployee.shiftStartedAt, role);
            updateData.isOnShift = false;
            updateData.shiftStartedAt = null;
        }
    }

    private validateMinimumShiftDuration(shiftStartedAt: Date | null, role: string | undefined) {
        if (role !== 'EMPLOYEE' || !shiftStartedAt) return;

        const diffInMs = Date.now() - new Date(shiftStartedAt).getTime();
        const diffInHours = diffInMs / (1000 * 60 * 60);

        if (diffInHours < MIN_SHIFT_DURATION_HOURS) {
            throw new BadRequestException(`Mesaiye başladıktan sonra en az ${MIN_SHIFT_DURATION_HOURS} saat sahada aktif kalmalısınız.`);
        }
    }

    private mapProfileFields(dto: UpdateEmployeeDto, updateData: Prisma.UserUpdateInput) {
        if (dto.name !== undefined) updateData.name = dto.name;
        if (dto.phone !== undefined) updateData.phone = dto.phone;
        if (dto.identityNo !== undefined) updateData.identityNo = dto.identityNo;
        if (dto.title !== undefined) updateData.title = dto.title;
        if (dto.lastLatitude !== undefined) updateData.lastLatitude = dto.lastLatitude;
        if (dto.lastLongitude !== undefined) updateData.lastLongitude = dto.lastLongitude;
        if (dto.lastLocationAt !== undefined) updateData.lastLocationAt = dto.lastLocationAt;
    }

    async remove(id: string, institutionId: string) {
        // Sadece kendi kurumundaki bir çalışan silinebilir (findOne kurum filtresi uygular).
        await this.findOne(id, institutionId);
        return this.employeesRepository.deleteEmployee(id);
    }

    async findUnassigned() {
        return this.employeesRepository.findUnassigned();
    }

    async assignToInstitution(employeeId: string, institutionId: string) {
        const employee = await this.employeesRepository.findOneAnywhere(employeeId);
        if (!employee) throw new NotFoundException('Çalışan bulunamadı.');
        if (employee.institutionId) throw new BadRequestException('Bu çalışan zaten başka bir kuruma bağlı.');

        return this.employeesRepository.assignToInstitution(employeeId, institutionId);
    }

    async togglePatientStatus(id: string, institutionId: string) {
        const patient = await this.employeesRepository.findPatient(id, institutionId);
        if (!patient) throw new NotFoundException('Hasta bulunamadı veya bu işlem için yetkiniz yok.');

        return this.employeesRepository.updatePatientStatus(id, !patient.isActive);
    }
}