import axiosInstance from './axios';

export interface CreateTransactionDto {
    title: string;
    amount: number;
    type: 'INCOME' | 'EXPENSE';
    date: string;
    description?: string;
}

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