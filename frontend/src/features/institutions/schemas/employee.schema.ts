import { z } from 'zod';

export const createEmployeeSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz.'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır.'),
});

export const updateEmployeeSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz.').optional(),
    password: z.string().min(6, 'Yeni şifre en az 6 karakter olmalıdır.').or(z.literal('')).optional(),
    isActive: z.boolean().optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;