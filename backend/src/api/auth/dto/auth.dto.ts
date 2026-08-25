/**
 * @file auth.dto.ts
 * @description Data Transfer Object (DTO) definitions and validations for authentication.
 */

import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDto {
    @IsEmail({}, { message: 'Lütfen geçerli bir e-posta adresi giriniz.' })
    @IsNotEmpty({ message: 'E-posta alanı boş bırakılamaz.' })
    email!: string;

    @IsNotEmpty({ message: 'Şifre alanı boş bırakılamaz.' })
    password!: string;
}
