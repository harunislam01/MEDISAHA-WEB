import { z } from 'zod';


// Yeni kurum ekleme kuralları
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

// Kurum güncelleme kuralları (Şifre ve Email zorunlu değil)
export const updateInstitutionSchema = z.object({
    name: z.string().min(2, 'Kurum adı en az 2 karakter olmalıdır.').optional(),
    managerName: z.string().min(2, 'Yetkili adı en az 2 karakter olmalıdır.').optional(),
    phone: z.string().regex(/^(05)[0-9]{9}$/, 'Lütfen geçerli bir telefon numarası giriniz.').optional(),
    address: z.string().min(10, 'Adres alanı en az 10 karakter olmalıdır.').optional(),
    city: z.string().min(2, 'İl alanı boş bırakılamaz.').optional(),
    district: z.string().min(2, 'İlçe alanı boş bırakılamaz.').optional(),
    isActive: z.boolean().optional(),
});

export type CreateInstitutionInput = z.infer<typeof createInstitutionSchema>;
export type UpdateInstitutionInput = z.infer<typeof updateInstitutionSchema>;