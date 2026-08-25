/**
 * @file useFinancials.ts
 * @description React Query hooks for fetching transactions, balance summaries, and creating transactions.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTransactions, fetchFinancialSummary, createTransaction, type CreateTransactionDto } from '../api/financials.api';

export const useGetTransactions = () => {
    return useQuery({
        queryKey: ['transactions'],
        queryFn: fetchTransactions,
    });
};

export const useGetFinancialSummary = () => {
    return useQuery({
        queryKey: ['financialSummary'],
        queryFn: fetchFinancialSummary,
    });
};

export const useCreateTransaction = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateTransactionDto) => createTransaction(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.invalidateQueries({ queryKey: ['financialSummary'] });
        },
    });
};