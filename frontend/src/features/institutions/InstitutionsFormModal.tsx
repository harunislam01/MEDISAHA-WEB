/**
 * @file InstitutionsFormModal.tsx
 * @description Accessible modal dialog for creating or updating healthcare institution entities.
 */

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    createInstitutionSchema,
    updateInstitutionSchema,
    type InstitutionFormData,
} from './schemas/institutions.schema';
import { FormInput } from '../../components/FormInput';

type FormModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: InstitutionFormData) => void | Promise<void>;
    initialData?: Partial<InstitutionFormData> | null;
};

export const InstitutionFormModal: React.FC<FormModalProps> = ({ isOpen, onClose, onSubmit, initialData }) => {
    const isEditMode = !!initialData;

    const defaultValues: InstitutionFormData = {
        name: '',
        managerName: '',
        phone: '',
        address: '',
        city: '',
        district: '',
        email: '',
        password: '',
        isActive: true,
    };

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<InstitutionFormData>({
        resolver: zodResolver(isEditMode ? updateInstitutionSchema : createInstitutionSchema) as any,
        defaultValues,
    });

    useEffect(() => {
        if (isOpen) {
            reset(initialData ? { ...defaultValues, ...initialData } : defaultValues);
        }
    }, [isOpen, initialData, reset]);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isSubmitting) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, isSubmitting, onClose]);

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="institution-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
        >
            <div className="w-full max-w-2xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto transition-all duration-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                    <h3 id="institution-modal-title" className="text-xl font-bold text-slate-900">
                        {isEditMode ? 'Kurum Bilgilerini Güncelle' : 'Yeni Kurum Tanımla'}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Pencereyi kapat"
                        className="text-slate-400 hover:text-slate-600 active:scale-95 text-2xl font-bold p-1 rounded-lg transition-colors cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput label="Kurum Adı" type="text" register={register('name')} error={errors.name?.message as string} />
                        <FormInput label="Kurum Yetkilisi (Müdür)" type="text" register={register('managerName')} error={errors.managerName?.message as string} />
                        <FormInput label="Telefon Numarası" type="text" placeholder="05xxxxxxxxx" register={register('phone')} error={errors.phone?.message as string} />
                        <FormInput label="İl" type="text" register={register('city')} error={errors.city?.message as string} />
                        <FormInput label="İlçe" type="text" register={register('district')} error={errors.district?.message as string} />
                    </div>

                    <div>
                        <label htmlFor="inst-address-input" className="block text-sm font-semibold text-slate-700 mb-2">Açık Adres</label>
                        <textarea
                            id="inst-address-input"
                            rows={3}
                            {...register('address')}
                            className={`w-full rounded-xl border p-3 text-sm outline-none transition-all duration-150 focus:ring-2 ${
                                errors.address ? 'border-red-500 focus:ring-red-200 bg-red-50/40' : 'border-slate-200 focus:border-sky-500 focus:ring-sky-200 bg-white'
                            }`}
                        />
                        {errors.address && <p role="alert" className="text-xs text-red-500 mt-1 font-medium">{String(errors.address.message)}</p>}
                    </div>

                    {!isEditMode && (
                        <div className="border-t border-slate-100 pt-4 mt-4">
                            <h4 className="text-sm font-bold text-slate-800 mb-3">Kurum Giriş Hesabı Tanımlama</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormInput label="Giriş E-postası" type="email" register={register('email')} error={errors.email?.message as string} />
                                <FormInput label="Giriş Şifresi" type="password" register={register('password')} error={errors.password?.message as string} />
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Vazgeç"
                            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 active:scale-95 cursor-pointer transition-all duration-150"
                        >
                            Vazgeç
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            aria-label={isEditMode ? 'Güncelle' : 'Kurumu Kaydet'}
                            className="px-5 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 active:scale-95 disabled:bg-sky-400 disabled:opacity-50 cursor-pointer shadow-md shadow-sky-600/20 transition-all duration-150"
                        >
                            {isSubmitting ? 'Kaydediliyor...' : isEditMode ? 'Güncelle' : 'Kurumu Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};