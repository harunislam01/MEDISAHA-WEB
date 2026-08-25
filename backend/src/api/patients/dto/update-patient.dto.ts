/**
 * @file update-patient.dto.ts
 * @description Data Transfer Object for updating patient information and active status.
 */

import { PartialType } from '@nestjs/mapped-types';
import { CreatePatientDto } from './create-patient.dto';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdatePatientDto extends PartialType(CreatePatientDto) {
    @IsOptional()
    @IsBoolean({ message: 'Aktiflik durumu sadece boolean olabilir.' })
    isActive?: boolean;
}
