/**
 * @file institutions.schema.ts
 * @description Zod validation schemas and TypeScript types for institution forms.
 */

import { z } from 'zod';

export const createInstitutionSchema = z.object({
    name: z.string().min(2, 'Kurum adı en az 2 karakter olmalıdır.'),
    managerName: z.string().min(2, 'Yetkili adı en az 2 karakter olmalıdır.'),
    phone: z.string().regex(/^(05)[0-9]{9}$/, 'Lütfen geçerli bir Türkiye telefon numarası giriniz (Örn: 05554443322).'),
    address: z.string().min(10, 'Adres alanı en az 10 karakter olmalıdır.'),
    city: z.string().min(2, 'İl alanı boş bırakılamaz.'),
    district: z.string().min(2, 'İlçe alanı boş bırakılamaz.'),
    email: z.string().email('Geçerli bir e-posta adresi giriniz.'),
    password: z.string().min(6, 'Kurum giriş şifresi en az 6 karakter olmalıdır.'),
});

export const updateInstitutionSchema = createInstitutionSchema.partial().extend({
    isActive: z.boolean().optional(),
});

export type CreateInstitutionInput = z.infer<typeof createInstitutionSchema>;
export type UpdateInstitutionInput = z.infer<typeof updateInstitutionSchema>;
export type InstitutionFormData = CreateInstitutionInput & { isActive?: boolean };