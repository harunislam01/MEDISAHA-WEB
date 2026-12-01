/**
 * @file employee.dto.ts
 * @description Data Transfer Objects (DTOs) for creating and updating employee profiles.
 */

import { IsString, IsEmail, MinLength, IsBoolean, IsOptional, Length, IsNumber, IsDateString, Matches } from 'class-validator';

// bkz. institutions.dto.ts — aynı asgari parola politikası tüm hesap tiplerinde tutarlı uygulanır.
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
const STRONG_PASSWORD_MESSAGE = 'Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.';

export class CreateEmployeeDto {
    @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
    email!: string;

    @IsString()
    @MinLength(8, { message: 'Çalışan şifresi en az 8 karakter olmalıdır.' })
    @Matches(STRONG_PASSWORD_REGEX, { message: STRONG_PASSWORD_MESSAGE })
    password!: string;

    @IsString({ message: 'Ad Soyad zorunludur.' })
    @MinLength(2, { message: 'Ad Soyad çok kısa.' })
    name!: string;

    @IsString({ message: 'Telefon numarası zorunludur.' })
    phone!: string;

    @IsString({ message: 'T.C. Kimlik No zorunludur.' })
    @Length(11, 11, { message: 'T.C. Kimlik No tam 11 haneli olmalıdır.' })
    identityNo!: string;

    @IsString({ message: 'Unvan/Görev zorunludur.' })
    title!: string;
}

export class UpdateEmployeeDto {
    @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
    @IsOptional()
    email?: string;

    @IsString()
    @MinLength(8, { message: 'Yeni şifre en az 8 karakter olmalıdır.' })
    @Matches(STRONG_PASSWORD_REGEX, { message: STRONG_PASSWORD_MESSAGE })
    @IsOptional()
    password?: string;

    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    phone?: string;

    @IsString()
    @Length(11, 11)
    @IsOptional()
    identityNo?: string;

    @IsString()
    @IsOptional()
    title?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;

    @IsBoolean()
    @IsOptional()
    isOnShift?: boolean;

    @IsNumber()
    @IsOptional()
    lastLatitude?: number;

    @IsNumber()
    @IsOptional()
    lastLongitude?: number;

    @IsDateString()
    @IsOptional()
    lastLocationAt?: Date;
}