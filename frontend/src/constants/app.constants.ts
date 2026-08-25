/**
 * @file app.constants.ts
 * @description Centralized constants for frontend operations, pricing, and system defaults.
 */

export const UNIT_TASK_EARNING_PRICE = 250;

export const TASK_STATUS_OPTIONS = [
    { value: 'PENDING', label: 'Bekliyor', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'IN_PROGRESS', label: 'İşlemde', color: 'bg-sky-100 text-sky-800' },
    { value: 'COMPLETED', label: 'Tamamlandı', color: 'bg-green-100 text-green-800' },
    { value: 'CANCELLED', label: 'İptal Edildi', color: 'bg-red-100 text-red-800' },
] as const;

export const DEFAULT_MAP_CENTER: [number, number] = [39.92077, 32.85411]; // Ankara / Türkiye
export const LOCATION_TRACK_INTERVAL_MS = 180000; // 3 dakika
