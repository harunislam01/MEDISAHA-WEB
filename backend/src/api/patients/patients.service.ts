import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PatientsRepository } from './patients.repository';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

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
    const existingPatient = await this.patientsRepository.findOne(institutionId, id);
    if (!existingPatient) {
      throw new NotFoundException('Güncellenecek hasta bulunamadı veya bu hastaya müdahale yetkiniz yok.');
    }

    if (updatePatientDto.identityNo && updatePatientDto.identityNo !== existingPatient.identityNo) {
      const tcCheck = await this.patientsRepository.findByIdentityNo(updatePatientDto.identityNo);
      if (tcCheck) {
        throw new ConflictException('Girdiğiniz T.C. Kimlik numarası sistemde başka bir hastaya ait.');
      }
    }
    return this.patientsRepository.update(id, updatePatientDto);
  }


  // EKLENEN SİLME METODU
  async delete(id: string) {
    return this.patientsRepository.delete(id);
  }

}