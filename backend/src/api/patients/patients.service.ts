/**
 * @file patients.service.ts
 * @description Business logic for patient registration, unique identity verification, updates, and deletion.
 */

import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PatientsRepository } from './patients.repository';
import type { CreatePatientDto } from './dto/create-patient.dto';
import type { UpdatePatientDto } from './dto/update-patient.dto';

@Injectable()
export class PatientsService {
  constructor(private readonly patientsRepository: PatientsRepository) { }

  async create(createPatientDto: CreatePatientDto, institutionId: string) {
    const existingPatient = await this.patientsRepository.findByIdentityNo(createPatientDto.identityNo);
    if (existingPatient) {
      throw new ConflictException('Bu T.C. Kimlik numarasıyla kayıtlı bir hasta zaten mevcut.');
    }
    return this.patientsRepository.create(createPatientDto, institutionId);
  }

  async findAll(institutionId: string, search?: string) {
    return this.patientsRepository.findAll(institutionId, search);
  }

  async findOne(institutionId: string, patientId: string) {
    const patient = await this.patientsRepository.findOne(institutionId, patientId);
    if (!patient) {
      throw new NotFoundException('Hasta bulunamadı veya bu hastayı görüntüleme yetkiniz yok.');
    }
    return patient;
  }

  async update(id: string, updatePatientDto: UpdatePatientDto, institutionId: string) {
    const existingPatient = await this.findOne(institutionId, id);

    if (updatePatientDto.identityNo && updatePatientDto.identityNo !== existingPatient.identityNo) {
      const tcCheck = await this.patientsRepository.findByIdentityNo(updatePatientDto.identityNo);
      if (tcCheck) {
        throw new ConflictException('Girdiğiniz T.C. Kimlik numarası sistemde başka bir hastaya ait.');
      }
    }
    return this.patientsRepository.update(id, updatePatientDto);
  }

  async delete(id: string, institutionId: string) {
    // Başka bir kurumun hastasını silmeyi engelle: önce bu kuruma ait mi diye doğrula.
    await this.findOne(institutionId, id);
    return this.patientsRepository.delete(id);
  }
}