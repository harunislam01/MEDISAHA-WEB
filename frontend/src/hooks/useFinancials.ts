import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTransactions, fetchFinancialSummary, createTransaction } from '../api/financials.api';
import { type CreateTransactionDto } from '../api/financials.api';

// Tüm işlemleri getir
export const useGetTransactions = () => {
    return useQuery({
        queryKey: ['transactions'],
        queryFn: fetchTransactions,
    });
};

// Finansal özetleri (Gelir/Gider/Net) getir
export const useGetFinancialSummary = () => {
    return useQuery({
        queryKey: ['financialSummary'],
        queryFn: fetchFinancialSummary,
    });
};

// Yeni işlem (Gelir/Gider) ekle
export const useCreateTransaction = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateTransactionDto) => createTransaction(data),
        onSuccess: () => {
            // Ekleme başarılı olunca listeyi ve özetleri güncelle
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.invalidateQueries({ queryKey: ['financialSummary'] });
        },
    });
};