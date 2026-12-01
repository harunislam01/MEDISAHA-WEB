/**
 * @file institutions.dto.ts
 * @description Data Transfer Objects for creating and updating healthcare institutions and their admin credentials.
 */

import { IsString, IsNotEmpty, IsEmail, IsPhoneNumber, IsBoolean, IsOptional, MinLength, Matches, IsInt, Min, Max, IsNumber } from 'class-validator';

// Hastane/sağlık yazılımları için asgari parola karmaşıklığı: en az 1 büyük harf,
// 1 küçük harf ve 1 rakam. Sağlık Bilgi Yönetim Sistemleri Hakkında Yönetmelik'in
// parola politikalarına ilişkin asgari beklentisiyle uyumlu hale getirilmiştir.
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
const STRONG_PASSWORD_MESSAGE = 'Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.';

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
    @MinLength(8, { message: 'Kurum giriş şifresi en az 8 karakter olmalıdır.' })
    @Matches(STRONG_PASSWORD_REGEX, { message: STRONG_PASSWORD_MESSAGE })
    password!: string;
}

export class RenewLicenseDto {
    @IsInt({ message: 'Ay sayısı tam sayı olmalıdır.' })
    @Min(1, { message: 'En az 1 ay eklenmelidir.' })
    @Max(60, { message: 'Tek seferde en fazla 60 ay eklenebilir.' })
    months!: number;

    @IsNumber({}, { message: 'Ödenen tutar sayısal olmalıdır.' })
    @Min(0, { message: 'Tutar negatif olamaz.' })
    amountPaid!: number;

    @IsString()
    @IsOptional()
    note?: string;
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