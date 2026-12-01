/**
 * @file employee.schema.ts
 * @description Zod validation schemas and TypeScript types for employee creation and updates.
 */

import { z } from 'zod';

// Backend (employee.dto.ts) ile aynı parola politikası: en az 8 karakter, büyük + küçük harf + rakam.
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/;
const STRONG_PASSWORD_MESSAGE = 'Şifre en az bir büyük harf, bir küçük harf ve bir rakam içermelidir.';

export const createEmployeeSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz.'),
    password: z.string().min(8, 'Şifre en az 8 karakter olmalıdır.').regex(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE),
    name: z.string().min(2, 'Lütfen çalışanın Ad ve Soyadını giriniz.'),
    phone: z.string().min(10, 'Geçerli bir telefon numarası giriniz.'),
    identityNo: z.string().length(11, 'T.C. Kimlik No 11 haneli olmalıdır.'),
    title: z.string().min(2, 'Lütfen çalışanın unvanını (Örn: Saha Hemşiresi) giriniz.'),
});

export const updateEmployeeSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz.').optional(),
    password: z.string().min(8, 'Yeni şifre en az 8 karakter olmalıdır.').regex(STRONG_PASSWORD_REGEX, STRONG_PASSWORD_MESSAGE).or(z.literal('')).optional(),
    name: z.string().min(2).optional(),
    phone: z.string().min(10).optional(),
    identityNo: z.string().length(11).optional(),
    title: z.string().min(2).optional(),
    isActive: z.boolean().optional(),
    isOnShift: z.boolean().optional(),
    lastLatitude: z.number().optional(),
    lastLongitude: z.number().optional(),
    lastLocationAt: z.string().optional(),
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;