import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    createEmployeeSchema,
    updateEmployeeSchema
} from './schemas/employee.schema';

interface EmployeeFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: any) => void;
    initialData?: any;
}

export const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    initialData,
}) => {
    const isEditMode = !!initialData;

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(isEditMode ? updateEmployeeSchema : createEmployeeSchema),
        defaultValues: initialData || {},
    });

    useEffect(() => {
        if (isOpen) {
            reset(initialData || { email: '', password: '' });
        }
    }, [isOpen, initialData, reset]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-center justify-between border-b pb-4 mb-4">
                    <h3 className="text-lg font-bold text-gray-900">
                        {isEditMode ? 'Çalışan Bilgilerini Düzenle' : 'Yeni Çalışan Ekle'}
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* E-posta */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">E-posta Adresi</label>
                        <input
                            type="email"
                            {...register('email')}
                            className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            placeholder="ornek@kurum.com"
                        />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message as string}</p>}
                    </div>

                    {/* Şifre */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {isEditMode ? 'Yeni Şifre (Değiştirmek istemiyorsanız boş bırakın)' : 'Giriş Şifresi'}
                        </label>
                        <input
                            type="password"
                            {...register('password')}
                            className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            placeholder={isEditMode ? '••••••' : 'En az 6 karakter'}
                        />
                        {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message as string}</p>}
                    </div>

                    {/* Form Butonları */}
                    <div className="flex justify-end gap-3 border-t pt-4 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:bg-sky-400"
                        >
                            {isSubmitting ? 'Kaydediliyor...' : isEditMode ? 'Güncelle' : 'Çalışanı Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};