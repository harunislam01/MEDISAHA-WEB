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
    // role alanını hiçbir dış Enum'a bağlamadan, doğrudan string bazlı kontrol ediyoruz:
    role: z.string().refine((val) => ['ADMIN', 'PATIENT', 'DOCTOR', 'NURSE'].includes(val), {
        message: "Lütfen menüden geçerli bir sistem rolü seçiniz"
    }),
    institutionId: z.string().optional(),
});


export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;