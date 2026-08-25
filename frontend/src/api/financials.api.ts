/**
 * @file financials.api.ts
 * @description API service calls for financial transactions and summary metrics.
 */

import axiosInstance from './axios';
import { z } from 'zod';

export const CreateTransaction = z.object({
    title: z.string(),
    amount: z.number(),
    type: z.enum(['INCOME', 'EXPENSE']),
    date: z.string(),
    description: z.string().optional(),
});

export type CreateTransactionDto = z.infer<typeof CreateTransaction>;

export const fetchTransactions = async () => {
    const response = await axiosInstance.get('/financials');
    return response.data;
};

export const fetchFinancialSummary = async () => {
    const response = await axiosInstance.get('/financials/summary');
    return response.data;
};

export const createTransaction = async (data: CreateTransactionDto) => {
    const response = await axiosInstance.post('/financials', data);
    return response.data;
};