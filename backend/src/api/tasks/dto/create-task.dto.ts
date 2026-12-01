/**
 * @file create-task.dto.ts
 * @description Data Transfer Object for creating an institution task for a patient.
 */

import { IsString, IsNotEmpty, IsOptional, Matches, IsEnum } from 'class-validator';
import { ServiceType } from '@prisma/client';

export class CreateTaskDto {
    @IsString()
    @IsNotEmpty({ message: 'Tarih alanı zorunludur.' })
    date!: string;

    @IsString()
    @IsNotEmpty({ message: 'Saat alanı zorunludur.' })
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Geçerli bir saat giriniz (Örn: 14:30 veya 09:00).' })
    time!: string;

    @IsString()
    @IsOptional()
    description?: string;

    // Rehber 5.1 — hizmet türü (serum, pansuman, fizik tedavi...). Gönderilmezse OTHER kaydedilir.
    @IsEnum(ServiceType, { message: 'Geçerli bir hizmet türü seçiniz.' })
    @IsOptional()
    serviceType?: ServiceType;

    @IsString()
    @IsNotEmpty({ message: 'Hasta seçimi zorunludur.' })
    patientId!: string;
}
