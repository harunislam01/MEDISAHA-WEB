/**
 * @file InstitutionsFormModal.tsx
 * @description Modal dialog containing the form to create or edit healthcare institution entities.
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

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans">
            <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b pb-4 mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{isEditMode ? 'Kurum Bilgilerini Güncelle' : 'Yeni Kurum Tanımla'}</h3>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl font-bold cursor-pointer">&times;</button>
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
                        <label className="block text-sm font-medium text-gray-700 mb-1">Açık Adres</label>
                        <textarea
                            rows={3}
                            {...register('address')}
                            className={`w-full rounded-lg border p-2 text-sm outline-none focus:ring-2 ${
                                errors.address ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:border-sky-500 focus:ring-sky-200'
                            }`}
                        />
                        {errors.address && <p className="text-xs text-red-500 mt-1">{String(errors.address.message)}</p>}
                    </div>

                    {!isEditMode && (
                        <div className="border-t pt-4 mt-4">
                            <h4 className="text-sm font-semibold text-gray-800 mb-3">Kurum Giriş Hesabı Tanımlama</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormInput label="Giriş E-postası" type="email" register={register('email')} error={errors.email?.message as string} />
                                <FormInput label="Giriş Şifresi" type="password" register={register('password')} error={errors.password?.message as string} />
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 border-t pt-4 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer">Vazgeç</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:bg-sky-400 disabled:opacity-50 cursor-pointer flex items-center gap-2">
                            {isSubmitting ? 'Kaydediliyor...' : isEditMode ? 'Güncelle' : 'Kurumu Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};