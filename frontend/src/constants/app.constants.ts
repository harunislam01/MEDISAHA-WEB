/**
 * @file app.constants.ts
 * @description Centralized constants for frontend operations, pricing, and system defaults.
 */

/** Hizmet türü bilinmediğinde/OTHER için kullanılan varsayılan birim fiyat (TL). */
export const UNIT_TASK_EARNING_PRICE = 250;

export const TASK_STATUS_OPTIONS = [
    { value: 'PENDING', label: 'Bekliyor', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'IN_PROGRESS', label: 'İşlemde', color: 'bg-sky-100 text-sky-800' },
    { value: 'COMPLETED', label: 'Tamamlandı', color: 'bg-green-100 text-green-800' },
    { value: 'CANCELLED', label: 'İptal Edildi', color: 'bg-red-100 text-red-800' },
] as const;

export const DEFAULT_MAP_CENTER: [number, number] = [39.92077, 32.85411]; // Ankara / Türkiye
export const LOCATION_TRACK_INTERVAL_MS = 180000; // 3 dakika

// ---------------------------------------------------------------------------
// Hizmet türleri (backend'deki ServiceType enum'u ile birebir aynı değerler)
// ---------------------------------------------------------------------------
export const SERVICE_TYPE_OPTIONS = [
    { value: 'SERUM', label: 'Serum Takma' },
    { value: 'WOUND_CARE', label: 'Pansuman / Yara Bakımı' },
    { value: 'PHYSIOTHERAPY', label: 'Fizik Tedavi' },
    { value: 'INJECTION', label: 'Enjeksiyon' },
    { value: 'BLOOD_DRAW', label: 'Kan Alma' },
    { value: 'CATHETER', label: 'Kateter Bakımı' },
    { value: 'OTHER', label: 'Diğer' },
] as const;

/** Listelerde kısa gösterim için etiketler. */
export const SERVICE_TYPE_SHORT_LABELS: Record<string, string> = {
    SERUM: 'Serum',
    WOUND_CARE: 'Pansuman',
    PHYSIOTHERAPY: 'Fizik Tedavi',
    INJECTION: 'Enjeksiyon',
    BLOOD_DRAW: 'Kan Alma',
    CATHETER: 'Kateter',
    OTHER: 'Diğer',
};

// ---------------------------------------------------------------------------
// Ziyaret öncesi ekipman kontrol listesi (hizmet türüne göre)
// ---------------------------------------------------------------------------
export const SERVICE_EQUIPMENT: Record<string, string[]> = {
    SERUM: [
        'IV set ve kateter (uygun bore)',
        'Serum fizyolojik / şeker solüsyonu',
        'Turnike ve plaster',
        'Eldiven ve antiseptik',
        'Atık torbası',
    ],
    WOUND_CARE: [
        'Steril gazlı bez ve pansuman seti',
        'Povidon iyot veya klorheksidin',
        'Medikal makas ve cımbız',
        'Eldiven (steril)',
        'Yarayı örtmek için yapışkanlı bant',
    ],
    PHYSIOTHERAPY: [
        'TENS cihazı (gerekirse)',
        'Masaj yağı veya kremi',
        'Egzersiz bandı',
        'Hasta takip formu',
    ],
    INJECTION: [
        'İlaç ve enjektör (doğru doz)',
        'Steril pamuk ve alkol',
        'Eldiven',
        'Atık iğne kutusu',
    ],
    BLOOD_DRAW: [
        'Vacutainer tüpler (uygun renk)',
        'Turnike',
        'Steril iğne ve holder',
        'Plaster ve steril pamuk',
        'Soğutucu çanta (numuneler için)',
    ],
    CATHETER: [
        'Foley kateter (uygun numara)',
        'Steril eldiven',
        'Povidon iyot',
        'İdrar torbası',
        'Enjektör (balon şişirmek için)',
    ],
};

// ---------------------------------------------------------------------------
// Hizmet türüne göre komisyon / hakediş (TL)
// ---------------------------------------------------------------------------
export const SERVICE_COMMISSION: Record<string, number> = {
    SERUM: 150,
    WOUND_CARE: 100,
    PHYSIOTHERAPY: 200,
    INJECTION: 80,
    BLOOD_DRAW: 90,
    CATHETER: 120,
    OTHER: 75, // Varsayılan
};

/**
 * Bir görevin hakediş tutarını döndürür. serviceType boş/bilinmiyorsa OTHER oranı uygulanır.
 * Çalışan ekranı ve kurumun çalışan detay ekranı aynı fonksiyonu kullanır ki rakamlar tutarlı olsun.
 */
export const getTaskCommission = (serviceType?: string | null): number =>
    SERVICE_COMMISSION[serviceType ?? ''] ?? SERVICE_COMMISSION.OTHER;

// ---------------------------------------------------------------------------
// Hasta risk etiketi (backend'deki RiskLevel enum'u ile birebir aynı değerler)
// ---------------------------------------------------------------------------
export const RISK_LEVEL_OPTIONS = [
    { value: 'SAFE', label: 'Güvenli', badge: 'bg-green-50 text-green-700 border-green-200/60' },
    { value: 'CAUTION', label: 'Dikkat', badge: 'bg-amber-50 text-amber-700 border-amber-200/60' },
    { value: 'HIGH_RISK', label: 'Yüksek Risk', badge: 'bg-red-50 text-red-700 border-red-200/60' },
] as const;
