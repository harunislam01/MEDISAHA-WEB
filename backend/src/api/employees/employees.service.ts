import { Injectable, NotFoundException, ConflictException, BadRequestException } from "@nestjs/common";
import { EmployeesRepository } from "./employees.repository";
import { CreateEmployeeDto, UpdateEmployeeDto } from "./dto/employee.dto";
import { CreatePatientDto } from "../patients/dto/create-patient.dto";
import { Prisma } from "@prisma/client";
import * as bcrypt from 'bcrypt';

@Injectable()
export class EmployeesService {
    constructor(private readonly employeesRepository: EmployeesRepository) { }

    async getDashboardStats(institutionId: string) {
        return this.employeesRepository.getDashboardStats(institutionId);
    }

    async create(dto: CreateEmployeeDto, institutionId: string) {
        const existingUser = await this.employeesRepository.findUserByEmail(dto.email);
        if (existingUser) throw new ConflictException('Bu e-posta adresi sistemde zaten kayıtlı.');

        const hashedPassword = await bcrypt.hash(dto.password, 10);
        return this.employeesRepository.createEmployee(dto, hashedPassword, institutionId);
    }

    async findAll(institutionId: string) {
        return this.employeesRepository.findAllByInstitution(institutionId);
    }

    async findOne(id: string, institutionId: string) {
        const employee = await this.employeesRepository.findOne(id, institutionId);
        if (!employee) throw new NotFoundException('Çalışan bulunamadı veya bu işlem için yetkiniz yok.');
        return employee;
    }

    async update(id: string, dto: UpdateEmployeeDto, institutionId: string, role?: string) {
        const employee = await this.findOne(id, institutionId);

        const updateData: Prisma.UserUpdateInput = {};

        if (dto.email) {
            const existingUser = await this.employeesRepository.findUserByEmail(dto.email);
            if (existingUser && existingUser.id !== id) {
                throw new ConflictException('Bu e-posta adresi başka bir kullanıcı tarafından kullanılıyor.');
            }
            updateData.email = dto.email;
        }

        if (dto.password) updateData.password = await bcrypt.hash(dto.password, 10);

        // Account active status (institution-only)
        if (dto.isActive !== undefined) {
            if (role === 'EMPLOYEE') {
                throw new BadRequestException('Kendi hesap durumunuzu değiştiremezsiniz.');
            }
            updateData.isActive = dto.isActive;
        }

        // Shift status with 4-hour minimum lock (isOnShift)
        if (dto.isOnShift !== undefined) {
            if (dto.isOnShift === true && employee.isOnShift === false) {
                updateData.isOnShift = true;
                updateData.shiftStartedAt = new Date();
            }
            else if (dto.isOnShift === false && employee.isOnShift === true) {
                if (role === 'EMPLOYEE' && employee.shiftStartedAt) {
                    const now = new Date();
                    const diffInMs = now.getTime() - employee.shiftStartedAt.getTime();
                    const diffInHours = diffInMs / (1000 * 60 * 60);

                    if (diffInHours < 4) {
                        throw new BadRequestException('Mesaiye başladıktan sonra en az 4 saat sahada aktif kalmalısınız.');
                    }
                }

                updateData.isOnShift = false;
                updateData.shiftStartedAt = null;
            }
        }

        // Other profile fields
        if (dto.name !== undefined) updateData.name = dto.name;
        if (dto.phone !== undefined) updateData.phone = dto.phone;
        if (dto.identityNo !== undefined) updateData.identityNo = dto.identityNo;
        if (dto.title !== undefined) updateData.title = dto.title;

        // Location coordinates
        if (dto.lastLatitude !== undefined) updateData.lastLatitude = dto.lastLatitude;
        if (dto.lastLongitude !== undefined) updateData.lastLongitude = dto.lastLongitude;
        if (dto.lastLocationAt !== undefined) updateData.lastLocationAt = dto.lastLocationAt;

        return this.employeesRepository.updateEmployee(id, updateData);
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

    async findAllPatients(institutionId: string) {
        return [];
    }

    async createPatient(dto: CreatePatientDto, institutionId: string) {
        return {};
    }
}