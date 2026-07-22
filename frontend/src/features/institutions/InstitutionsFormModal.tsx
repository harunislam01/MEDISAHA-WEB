import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    createInstitutionSchema,
    updateInstitutionSchema,
    // type CreateInstitutionInput,
    // type UpdateInstitutionInput kullanılmadığı için yorum satırı yapıldı.
} from "./schemas/institutions.schema";

interface FormModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: any) => void;
    initialData?: any;
    //Eğer düzenleme modundaysak veriler gelecek
}

export const InstitutionFormModal: React.FC<FormModalProps> = ({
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
        resolver: zodResolver(isEditMode ? updateInstitutionSchema : createInstitutionSchema),
        defaultValues: initialData || {},
    });

    // Modal açıldığında veya initialData değiştiğinde formu doldur veya sıfırla.
    useEffect(() => {
        if (isOpen) {
            reset(initialData || {
                name: '',
                managerName: '',
                phone: '',
                address: '',
                city: '',
                district: '',
                email: '',
                password: '',
            });
        }
    }, [isOpen, initialData, reset]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b pb-4 mb-4">
                    <h3 className="text-xl font-bold text-gray-900">
                        {isEditMode ? 'Kurum Bilgilerini Güncelle' : 'Yeni Kurum Tanımla'}
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Kurum Adı */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Kurum Adı</label>
                            <input
                                type="text"
                                {...register('name')}
                                className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            />
                            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message as string}</p>}
                        </div>

                        {/* Kurum Yetkilisi */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Kurum Yetkilisi (Müdür)</label>
                            <input
                                type="text"
                                {...register('managerName')}
                                className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            />
                            {errors.managerName && <p className="text-xs text-red-500 mt-1">{errors.managerName.message as string}</p>}
                        </div>

                        {/* Telefon */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Telefon Numarası</label>
                            <input
                                type="text"
                                placeholder="05xxxxxxxxx"
                                {...register('phone')}
                                className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            />
                            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message as string}</p>}
                        </div>

                        {/* İl */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">İl</label>
                            <input
                                type="text"
                                {...register('city')}
                                className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            />
                            {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city.message as string}</p>}
                        </div>

                        {/* İlçe */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">İlçe</label>
                            <input
                                type="text"
                                {...register('district')}
                                className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                            />
                            {errors.district && <p className="text-xs text-red-500 mt-1">{errors.district.message as string}</p>}
                        </div>
                    </div>

                    {/* Adres */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Açık Adres</label>
                        <textarea
                            rows={3}
                            {...register('address')}
                            className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                        />
                        {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address.message as string}</p>}
                    </div>

                    {/* Giriş Bilgileri (Sadece yeni kayıt açılırken görünür) */}
                    {!isEditMode && (
                        <div className="border-t pt-4 mt-4">
                            <h4 className="text-sm font-semibold text-gray-800 mb-3">Kurum Giriş Hesabı Tanımlama</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Giriş E-postası</label>
                                    <input
                                        type="email"
                                        {...register('email')}
                                        className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                                    />
                                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message as string}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Giriş Şifresi</label>
                                    <input
                                        type="password"
                                        {...register('password')}
                                        className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                                    />
                                    {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message as string}</p>}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Form Butonları */}
                    <div className="flex justify-end gap-3 border-t pt-4 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                        >
                            Vazgeç
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:bg-sky-400"
                        >
                            {isSubmitting ? 'Kaydediliyor...' : isEditMode ? 'Güncelle' : 'Kurumu Kaydet'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
