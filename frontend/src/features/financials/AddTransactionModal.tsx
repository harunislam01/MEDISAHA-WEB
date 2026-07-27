// src/features/financials/AddTransactionModal.tsx
import React, { useState } from 'react';
import { useCreateTransaction } from '../../hooks/useFinancials';

interface AddTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose }) => {
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<'INCOME' | 'EXPENSE'>('INCOME');
    const [date, setDate] = useState('');
    const [description, setDescription] = useState('');

    const { mutate: createTransaction, isPending } = useCreateTransaction();

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        createTransaction(
            {
                title,
                amount: parseFloat(amount),
                type,
                date,
                description,
            },
            {
                onSuccess: () => {
                    // Formu temizle ve kapat
                    setTitle(''); setAmount(''); setType('INCOME'); setDate(''); setDescription('');
                    onClose();
                },
                onError: (err: any) => {
                    alert(err.response?.data?.message || 'İşlem eklenirken bir hata oluştu.');
                }
            }
        );
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900">Yeni Finansal İşlem Ekle</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl cursor-pointer">
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">İşlem Tipi</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value as 'INCOME' | 'EXPENSE')}
                            className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white"
                        >
                            <option value="INCOME">Gelir (Kasa Girişi)</option>
                            <option value="EXPENSE">Gider (Kasa Çıkışı)</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Başlık</label>
                            <input
                                type="text"
                                placeholder="Örn: Elektrik Faturası"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">Tutar (TL)</label>
                            <input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                                className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Tarih</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                            className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Açıklama (Opsiyonel)</label>
                        <textarea
                            placeholder="İşlem detayları..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isPending}
                            className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            className="px-4 py-2 text-sm text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer disabled:opacity-50"
                        >
                            {isPending ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};