import { Injectable, NotFoundException, ConflictException, BadRequestException } from "@nestjs/common";
import { EmployeesRepository } from "./employees.repository";
import { CreateEmployeeDto, UpdateEmployeeDto } from "./dto/employee.dto";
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

    async update(id: string, dto: UpdateEmployeeDto, institutionId: string) {
        await this.findOne(id, institutionId); // Güvenlik kontrolü

        const updateData: any = {};
        if (dto.email) {
            const existingUser = await this.employeesRepository.findUserByEmail(dto.email);
            if (existingUser && existingUser.id !== id) {
                throw new ConflictException('Bu e-posta adresi başka bir kullanıcı tarafından kullanılıyor.');
            }
            updateData.email = dto.email;
        }

        if (dto.password) updateData.password = await bcrypt.hash(dto.password, 10);
        if (dto.isActive !== undefined) updateData.isActive = dto.isActive;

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

    // Hasta listeleme ve ekleme metotları mevcut koddaki karmaşayı önlemek için serviste bırakıldı.
    // İleride bunları doğrudan Patients modülüne taşımak mimari açıdan daha sağlıklı olacaktır.
    async findAllPatients(institutionId: string) {
        return []; // Buraya kendi patient logic'ini bağlayabilirsin
    }
    async createPatient(dto: any, institutionId: string) {
        return {}; // Buraya kendi patient logic'ini bağlayabilirsin
    }
}