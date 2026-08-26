/**
 * @file FinancialsPage.tsx
 * @description Institution view for financial transaction logs and income/expense ledger balance summaries with skeleton support.
 */

import React, { useState } from 'react';
import { Sidebar } from '../Sidebar';
import { useGetFinancialSummary, useGetTransactions } from '../../hooks/useFinancials';
import { AddTransactionModal } from './AddTransactionModal';
import { DataTable, type Column } from '../../components/DataTable';
import { formatCurrency } from '../../utils/formatters';
import { StatCardSkeleton } from '../../components/Skeleton';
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
        {
            header: 'Tarih',
            cell: (row) => <span className="font-semibold text-slate-900">{new Date(row.date).toLocaleDateString('tr-TR')}</span>,
        },
        {
            header: 'Başlık',
            cell: (row) => <span className="font-medium text-slate-800">{row.title}</span>,
        },
        {
            header: 'Tip',
            cell: (row) => (
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    row.type === 'INCOME' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                    {row.type === 'INCOME' ? 'Gelir' : 'Gider'}
                </span>
            ),
        },
        {
            header: 'Açıklama',
            cell: (row) => <span className="max-w-xs truncate text-slate-500 text-sm block" title={row.description}>{row.description || '-'}</span>,
        },
        {
            header: 'Tutar',
            className: 'text-right font-bold',
            cell: (row) => (
                <span className={row.type === 'INCOME' ? 'text-green-600 font-extrabold' : 'text-red-600 font-extrabold'}>
                    {row.type === 'INCOME' ? '+' : '-'}{formatCurrency(row.amount)}
                </span>
            ),
        },
    ];

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900">Finans Yönetimi</h2>
                        <p className="text-sm text-slate-500 mt-1">Kurumunuzun gelir ve gider takibini yapın.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        aria-label="Yeni Finansal İşlem Ekle"
                        className="px-5 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-2xl hover:bg-sky-700 active:scale-95 shadow-md shadow-sky-600/20 cursor-pointer transition-all duration-150 hover:scale-[1.02]"
                    >
                        + Yeni İşlem Ekle
                    </button>
                </div>

                {isSummaryLoading ? (
                    <StatCardSkeleton count={3} />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Toplam Gelir</span>
                            <h3 className="text-3xl font-extrabold text-green-600 mt-2">{formatCurrency(summary?.totalIncome || 0)}</h3>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Toplam Gider</span>
                            <h3 className="text-3xl font-extrabold text-red-600 mt-2">{formatCurrency(summary?.totalExpense || 0)}</h3>
                        </div>
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Net Kasa Durumu</span>
                            <h3 className={`text-3xl font-extrabold mt-2 ${(summary?.netBalance || 0) >= 0 ? 'text-sky-600' : 'text-red-600'}`}>
                                {formatCurrency(summary?.netBalance || 0)}
                            </h3>
                        </div>
                    </div>
                )}

                <DataTable
                    columns={columns}
                    data={transactions}
                    isLoading={isTransactionsLoading}
                    emptyMessage="Henüz finansal bir işlem bulunmuyor."
                    ariaLabel="Finansal işlemler tablosu"
                />

                <AddTransactionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
            </main>
        </div>
    );
};