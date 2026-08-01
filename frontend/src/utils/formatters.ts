/**
 * Verilen sayısal değeri standart Türkiye (TL) para birimi formatına çevirir.
 * Örnek kullanım: formatCurrency(2500) => "2.500,00 ₺"
 */
export const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('tr-TR', {
        style: 'currency',
        currency: 'TRY'
    }).format(amount);
};