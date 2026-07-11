import { z } from 'zod';

export const UserRoleSchema = z.enum(['DOCTOR', 'NURSE', 'PATIENT', 'ADMIN']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const loginSchema = z.object({
    email: z.string().min(1, 'E-posta adresi zorunludur').email('Geçersiz e-posta formatı'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
});

export const registerSchema = z.object({
    fullname: z.string().min(3, 'Ad soyad en az 3 karakter olmalıdır'),
    email: z.string().min(1, 'E-posta adresi zorunludur').email('Geçersiz e-posta formatı'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
    // Hataya sebep olan errorMap nesnesini kaldırıp, alternatifi olan en temiz yapıyı kuruyoruz:
    role: z.string().min(1, 'Lütfen sistemdeki geçerli rollerden birini seçiniz').refine(
        (val) => ['DOCTOR', 'NURSE', 'PATIENT', 'ADMIN'].includes(val),
        { message: 'Geçersiz bir rol seçtiniz' }
    ),
});


export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;