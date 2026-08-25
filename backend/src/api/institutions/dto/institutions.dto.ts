/**
 * @file institutions.dto.ts
 * @description Data Transfer Objects for creating and updating healthcare institutions and their admin credentials.
 */

import { IsString, IsNotEmpty, IsEmail, IsPhoneNumber, IsBoolean, IsOptional, MinLength } from 'class-validator';

export class CreateInstitutionDto {
    @IsString()
    @IsNotEmpty({ message: 'Kurum adı boş bırakılamaz.' })
    name!: string;

    @IsString()
    @IsNotEmpty({ message: 'Kurum yetkilisi adı boş bırakılamaz.' })
    managerName!: string;

    @IsPhoneNumber('TR', { message: 'Geçerli bir Türkiye telefon numarası giriniz.' })
    phone!: string;

    @IsString()
    @IsNotEmpty({ message: 'Adres alanı boş bırakılamaz.' })
    address!: string;

    @IsString()
    @IsNotEmpty({ message: 'İl alanı boş bırakılamaz.' })
    city!: string;

    @IsString()
    @IsNotEmpty({ message: 'İlçe alanı boş bırakılamaz.' })
    district!: string;

    @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
    email!: string;

    @IsString()
    @MinLength(6, { message: 'Kurum giriş şifresi en az 6 karakter olmalıdır.' })
    password!: string;
}

export class UpdateInstitutionDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    managerName?: string;

    @IsPhoneNumber('TR', { message: 'Geçerli bir telefon numarası giriniz.' })
    @IsOptional()
    phone?: string;

    @IsString()
    @IsOptional()
    address?: string;

    @IsString()
    @IsOptional()
    city?: string;

    @IsString()
    @IsOptional()
    district?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}