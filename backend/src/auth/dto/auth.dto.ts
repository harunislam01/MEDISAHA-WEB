import { IsEmail, IsNotEmpty, MinLength } from "class-validator";

export class RegisterDto {
    @IsEmail({}, { message: 'Lütfen geçerli bir e-posta adresi giriniz.' })
    @IsNotEmpty({ message: 'E-posta alanı boş bırakılamaz.' })
    email!: string;

    @MinLength(6, { message: 'Şifre en az 6 karakter uzunluğunda olmalıdır.' })
    @IsNotEmpty({ message: 'Şifre alanı boş bırakılamaz.' })
    password!: string;
}

export class LoginDto {
    @IsEmail({}, { message: 'Lütfen geçerli bir e-posta adresi giriniz.' })
    @IsNotEmpty({ message: 'E-posta alanı boş bırakılamaz.' })
    email!: string;

    @IsNotEmpty({ message: 'Şifre alanı boş bırakılamaz.' })
    password!: string;
}

export enum UserRole {
    ADMIN = 'admin',
    DOCTOR = 'doctor',
    PATIENT = 'patient',
    SECRETARY = 'secretary',
}