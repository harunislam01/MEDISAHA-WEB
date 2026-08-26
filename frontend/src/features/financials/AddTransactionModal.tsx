/**
 * @file AddTransactionModal.tsx
 * @description Accessible modal form component for adding new income or expense transaction entries.
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateTransaction } from '../../hooks/useFinancials';
import { FormInput } from '../../components/FormInput';
import toast from 'react-hot-toast';

const TransactionFormSchema = z.object({
    title: z.string().min(2, 'Başlık en az 2 karakter olmalıdır.'),
    amount: z.number().min(0.01, 'Tutar 0 dan büyük olmalıdır.'),
    type: z.enum(['INCOME', 'EXPENSE']),
    date: z.string().min(1, 'Tarih zorunludur.'),
    description: z.string().optional(),
});

type TransactionFormData = z.infer<typeof TransactionFormSchema>;

type AddTransactionModalProps = {
    isOpen: boolean;
    onClose: () => void;
};

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose }) => {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<TransactionFormData>({
        resolver: zodResolver(TransactionFormSchema),
        defaultValues: {
            type: 'INCOME',
            title: '',
            amount: 0,
            date: new Date().toISOString().split('T')[0],
            description: '',
        },
    });

    const { mutate: createTransaction, isPending } = useCreateTransaction();

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isPending) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, isPending, onClose]);

    if (!isOpen) return null;

    const onSubmit = (data: TransactionFormData) => {
        createTransaction(data, {
            onSuccess: () => {
                reset();
                onClose();
                toast.success('İşlem başarıyla eklendi.');
            },
            onError: (err: any) => {
                toast.error(err.response?.data?.message || 'İşlem eklenirken bir hata oluştu.');
            },
        });
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-transaction-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
        >
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl transition-all duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 id="add-transaction-modal-title" className="text-lg font-bold text-slate-900">Yeni Finansal İşlem Ekle</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Pencereyi kapat"
                        className="text-slate-400 hover:text-slate-600 font-bold text-xl cursor-pointer p-1"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
                    <div>
                        <label htmlFor="tx-type-select" className="block text-sm font-semibold text-slate-700 mb-1.5">İşlem Tipi</label>
                        <select
                            id="tx-type-select"
                            {...register('type')}
                            className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white transition-all"
                        >
                            <option value="INCOME">Gelir (Kasa Girişi)</option>
                            <option value="EXPENSE">Gider (Kasa Çıkışı)</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <FormInput
                            label="Başlık"
                            type="text"
                            placeholder="Örn: Medikal Sarf Malzeme"
                            register={register('title')}
                            error={errors.title?.message}
                        />
                        <FormInput
                            label="Tutar (TL)"
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            register={register('amount', { valueAsNumber: true })}
                            error={errors.amount?.message}
                        />
                    </div>

                    <FormInput
                        label="Tarih"
                        type="date"
                        register={register('date')}
                        error={errors.date?.message}
                    />

                    <div>
                        <label htmlFor="tx-desc-input" className="block text-sm font-semibold text-slate-700 mb-1.5">Açıklama (Opsiyonel)</label>
                        <textarea
                            id="tx-desc-input"
                            placeholder="İşlem detayları..."
                            {...register('description')}
                            rows={3}
                            className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none bg-white transition-all"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isPending}
                            aria-label="İptal"
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 active:scale-95 cursor-pointer disabled:opacity-50 transition-all duration-150"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={isPending}
                            aria-label="İşlemi Kaydet"
                            className="px-5 py-2 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 active:scale-95 cursor-pointer disabled:opacity-50 shadow-md shadow-sky-600/20 transition-all duration-150"
                        >
                            {isPending ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};