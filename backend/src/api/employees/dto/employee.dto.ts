import { IsString, IsNotEmpty, IsEmail, MinLength, IsBoolean, IsOptional } from "class-validator";

export class CreateEmployeeDto {
    @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
    email!: string;

    @IsString()
    @MinLength(6, { message: 'Çalışan şifresi en az 6 karakter olmalıdır.' })
    password!: string;

    // Not: Çalışanın bağlı olacağı institutionId, istek atan kurumun token'ından (req.user) otomatik alınacak.
    // Bu yüzden DTO içine institutionId eklemiyoruz (Güvenlik Önlemi).
}

export class UpdateEmployeeDto {
    @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
    @IsOptional()
    email?: string;

    @IsString()
    @MinLength(6, { message: 'Yeni şifre en az 6 karakter olmalıdır.' })
    @IsOptional()
    password?: string;

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}