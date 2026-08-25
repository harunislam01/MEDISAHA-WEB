/**
 * @file employee.schema.ts
 * @description Zod validation schemas and TypeScript types for employee creation and updates.
 */

import { z } from 'zod';

export const createEmployeeSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz.'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır.'),
    name: z.string().min(2, 'Lütfen çalışanın Ad ve Soyadını giriniz.'),
    phone: z.string().min(10, 'Geçerli bir telefon numarası giriniz.'),
    identityNo: z.string().length(11, 'T.C. Kimlik No 11 haneli olmalıdır.'),
    title: z.string().min(2, 'Lütfen çalışanın unvanını (Örn: Saha Hemşiresi) giriniz.'),
});

export const updateEmployeeSchema = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz.').optional(),
    password: z.string().min(6, 'Yeni şifre en az 6 karakter olmalıdır.').or(z.literal('')).optional(),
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