import { IsEmail, IsNotEmpty, MinLength, IsString, IsEnum, IsOptional } from "class-validator";
import { Role } from "@prisma/client";

// export enum UserRole {
//     ADMIN = 'admin',
//     DOCTOR = 'doctor',
//     PATIENT = 'patient',
//     SECRETARY = 'secretary',
// }


// export class RegisterDto {
//     @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz.' })
//     email!: string;

//     @IsString()
//     @MinLength(6, { message: 'Şifre en az 6 karakter olmalıdır.' })
//     password!: string;

//     // Yeni Eklenen Alanlar:
//     @IsString()
//     @IsOptional()
//     name?: string;

//     // Prisma'nın Role enum'ını buraya bağladık. 
//     // Frontend'den gelen değer büyük harflerle (PATIENT, EMPLOYEE vb.) olmak ZORUNDADIR.
//     @IsEnum(Role, { message: 'Geçersiz bir rol seçtiniz. Değer ADMIN, INSTITUTION, EMPLOYEE veya PATIENT olmalıdır.' })
//     @IsOptional()
//     role?: Role;

//     @IsString()
//     @IsOptional()
//     institutionId?: string;
// }

export class LoginDto {
    @IsEmail({}, { message: 'Lütfen geçerli bir e-posta adresi giriniz.' })
    @IsNotEmpty({ message: 'E-posta alanı boş bırakılamaz.' })
    email!: string;

    @IsNotEmpty({ message: 'Şifre alanı boş bırakılamaz.' })
    password!: string;
}
