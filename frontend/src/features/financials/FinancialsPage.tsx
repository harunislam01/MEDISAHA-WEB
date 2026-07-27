// src/features/financials/FinancialsPage.tsx
import React, { useState } from 'react';
import { InstitutionSidebar } from '../institutions/InstitutionSidebar';
import { useGetFinancialSummary, useGetTransactions } from '../../hooks/useFinancials';
import { AddTransactionModal } from './AddTransactionModal';

// Para birimi formatlayıcı yardımcı fonksiyon
const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
};

export const FinancialsPage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    // React Query ile verileri çekiyoruz
    const { data: summary, isLoading: isSummaryLoading } = useGetFinancialSummary();
    const { data: transactions = [], isLoading: isTransactionsLoading } = useGetTransactions();

    return (
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">

                {/* Üst Kısım ve Özet Kartları */}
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

                {/* Özet İstatistik Kartları */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Toplam Gelir Kartı */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-sm font-semibold text-gray-500 mb-1">Toplam Gelir</p>
                        <h3 className="text-2xl font-bold text-green-600">
                            {isSummaryLoading ? '...' : formatCurrency(summary?.totalIncome || 0)}
                        </h3>
                    </div>

                    {/* Toplam Gider Kartı */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-sm font-semibold text-gray-500 mb-1">Toplam Gider</p>
                        <h3 className="text-2xl font-bold text-red-600">
                            {isSummaryLoading ? '...' : formatCurrency(summary?.totalExpense || 0)}
                        </h3>
                    </div>

                    {/* Net Durum Kartı */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <p className="text-sm font-semibold text-gray-500 mb-1">Net Kasa Durumu</p>
                        <h3 className={`text-2xl font-bold ${summary?.netBalance >= 0 ? 'text-sky-600' : 'text-red-600'}`}>
                            {isSummaryLoading ? '...' : formatCurrency(summary?.netBalance || 0)}
                        </h3>
                    </div>
                </div>

                {/* İşlemler Tablosu */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <th className="p-4">Tarih</th>
                                <th className="p-4">Başlık</th>
                                <th className="p-4">Tip</th>
                                <th className="p-4">Açıklama</th>
                                <th className="p-4 text-right">Tutar</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                            {isTransactionsLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">Yükleniyor...</td>
                                </tr>
                            ) : transactions.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">Henüz finansal bir işlem bulunmuyor.</td>
                                </tr>
                            ) : (
                                transactions.map((transaction: any) => (
                                    <tr key={transaction.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">
                                            {new Date(transaction.date).toLocaleDateString('tr-TR')}
                                        </td>
                                        <td className="p-4 font-medium">{transaction.title}</td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${transaction.type === 'INCOME'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}>
                                                {transaction.type === 'INCOME' ? 'Gelir' : 'Gider'}
                                            </span>
                                        </td>
                                        <td className="p-4 max-w-xs truncate text-gray-500" title={transaction.description}>
                                            {transaction.description || '-'}
                                        </td>
                                        <td className={`p-4 text-right font-bold ${transaction.type === 'INCOME' ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                            {transaction.type === 'INCOME' ? '+' : '-'}{formatCurrency(transaction.amount)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>

            {/* Modal Entegrasyonu */}
            <AddTransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
};