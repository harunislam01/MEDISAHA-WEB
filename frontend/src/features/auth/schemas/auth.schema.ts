/**
 * @file auth.schema.ts
 * @description Zod validation schemas and TypeScript types for user authentication.
 */

import { z } from 'zod';

export const UserRoleSchema = z.enum(['ADMIN', 'INSTITUTION', 'EMPLOYEE', 'PATIENT']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const loginSchema = z.object({
    email: z.string().min(1, 'E-posta adresi zorunludur.').email('Geçersiz e-posta formatı.'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır.'),
});

export type LoginFormData = z.infer<typeof loginSchema>;