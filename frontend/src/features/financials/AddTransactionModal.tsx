/**
 * @file AddTransactionModal.tsx
 * @description Modal form component for adding new income or expense transaction entries.
 */

import React from 'react';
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900">Yeni Finansal İşlem Ekle</h3>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold text-xl cursor-pointer">✕</button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">İşlem Tipi</label>
                        <select {...register('type')} className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white">
                            <option value="INCOME">Gelir (Kasa Girişi)</option>
                            <option value="EXPENSE">Gider (Kasa Çıkışı)</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <FormInput
                            label="Başlık"
                            type="text"
                            placeholder="Örn: Elektrik Faturası"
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
                        <label className="block text-xs font-semibold text-gray-600 mb-1">Açıklama (Opsiyonel)</label>
                        <textarea
                            placeholder="İşlem detayları..."
                            {...register('description')}
                            rows={3}
                            className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button type="button" onClick={onClose} disabled={isPending} className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer disabled:opacity-50">İptal</button>
                        <button type="submit" disabled={isPending} className="px-4 py-2 text-sm text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer disabled:opacity-50 flex items-center gap-2">
                            {isPending ? 'Kaydediliyor...' : 'Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};