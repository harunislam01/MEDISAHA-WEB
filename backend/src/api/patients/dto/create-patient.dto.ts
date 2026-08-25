/**
 * @file create-patient.dto.ts
 * @description Data Transfer Object for registering a new patient under an institution.
 */

import { IsString, IsNotEmpty, IsOptional, Length } from 'class-validator';

export class CreatePatientDto {
    @IsString()
    @IsNotEmpty({ message: 'T.C. Kimlik No zorunludur.' })
    @Length(11, 11, { message: 'T.C. Kimlik No 11 haneli olmalıdır.' })
    identityNo!: string;

    @IsString()
    @IsNotEmpty({ message: 'Hasta adı zorunludur.' })
    name!: string;

    @IsString()
    @IsNotEmpty({ message: 'Telefon numarası zorunludur.' })
    @Length(10, 15, { message: 'Geçerli bir telefon numarası giriniz.' })
    phone!: string;

    @IsString()
    @IsNotEmpty({ message: 'Adres zorunludur.' })
    @Length(5, 500, { message: 'Adres en az 5 karakter olmalıdır.' })
    address!: string;

    @IsString()
    @IsOptional()
    description?: string;
}
