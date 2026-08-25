/**
 * @file formatters.ts
 * @description Utility functions for formatting currency and numbers into Turkish localization standards.
 */

/**
 * Converts a numerical amount into Turkish Lira currency representation (e.g. 2500 -> "₺2.500,00").
 */
export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY',
    }).format(amount);
};