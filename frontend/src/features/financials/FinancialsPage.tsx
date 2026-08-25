/**
 * @file FinancialsPage.tsx
 * @description Institution view for financial transaction logs and income/expense ledger balance summaries.
 */

import React, { useState } from 'react';
import { Sidebar } from '../Sidebar';
import { useGetFinancialSummary, useGetTransactions } from '../../hooks/useFinancials';
import { AddTransactionModal } from './AddTransactionModal';
import { DataTable, type Column } from '../../components/DataTable';
import { formatCurrency } from '../../utils/formatters';
import { z } from 'zod';

export const TransactionSchema = z.object({
    id: z.string(),
    date: z.string(),
    title: z.string(),
    type: z.enum(['INCOME', 'EXPENSE']),
    description: z.string(),
    amount: z.number(),
});

type Transaction = z.infer<typeof TransactionSchema>;

export const FinancialsPage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { data: summary, isLoading: isSummaryLoading } = useGetFinancialSummary();
    const { data: transactions = [], isLoading: isTransactionsLoading } = useGetTransactions();

    const columns: Column<Transaction>[] = [
        { header: 'Tarih', cell: (row) => new Date(row.date).toLocaleDateString('tr-TR') },
        { header: 'Başlık', cell: (row) => <span className="font-medium">{row.title}</span> },
        {
            header: 'Tip',
            cell: (row) => (
                <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${row.type === 'INCOME' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {row.type === 'INCOME' ? 'Gelir' : 'Gider'}
                </span>
            ),
        },
        { header: 'Açıklama', cell: (row) => <span className="max-w-xs truncate text-gray-500" title={row.description}>{row.description || '-'}</span> },
        {
            header: 'Tutar',
            className: 'text-right font-bold',
            cell: (row) => <span className={row.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}>{row.type === 'INCOME' ? '+' : '-'}{formatCurrency(row.amount)}</span>,
        },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Finans Yönetimi</h2>
                        <p className="text-sm text-gray-500">Kurumunuzun gelir ve gider takibini yapın.</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 shadow-md cursor-pointer transition-colors"
                    >
                        + Yeni İşlem Ekle
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-sm font-semibold text-gray-500 mb-1">Toplam Gelir</p>
                        <h3 className="text-2xl font-bold text-green-600">{isSummaryLoading ? '...' : formatCurrency(summary?.totalIncome || 0)}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-sm font-semibold text-gray-500 mb-1">Toplam Gider</p>
                        <h3 className="text-2xl font-bold text-red-600">{isSummaryLoading ? '...' : formatCurrency(summary?.totalExpense || 0)}</h3>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-sm font-semibold text-gray-500 mb-1">Net Kasa Durumu</p>
                        <h3 className={`text-2xl font-bold ${(summary?.netBalance || 0) >= 0 ? 'text-sky-600' : 'text-red-600'}`}>{isSummaryLoading ? '...' : formatCurrency(summary?.netBalance || 0)}</h3>
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={transactions}
                    isLoading={isTransactionsLoading}
                    emptyMessage="Henüz finansal bir işlem bulunmuyor."
                />

                <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
            </main>
        </div>
    );
};