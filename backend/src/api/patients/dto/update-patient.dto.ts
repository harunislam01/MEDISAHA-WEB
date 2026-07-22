import { PartialType } from '@nestjs/mapped-types';
import { CreatePatientDto } from './create-patient.dto';
import { IsBoolean, IsOptional } from 'class-validator';


export class UpdatePatientDto extends PartialType(CreatePatientDto) {
    @IsOptional()
    @IsBoolean({ message: 'Aktiflik durumu sadece true veya false olabilir' })
    isActive?: boolean;
}
