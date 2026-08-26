/**
 * @file EmployeeProfile.tsx
 * @description View and form for employees to manage their personal contact details and password with skeleton and a11y support.
 */

import React, { useEffect } from 'react';
import { Sidebar } from '../Sidebar';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { FormInput } from '../../components/FormInput';
import { useGetEmployee, useUpdateEmployee } from '../../hooks/useEmployees';
import type { UpdateEmployeeInput } from '../institutions/schemas/employee.schema';
import { FormSkeleton } from '../../components/Skeleton';
import toast from 'react-hot-toast';

export const EmployeeProfile: React.FC = () => {
    const queryClient = useQueryClient();

    const storedUser = typeof window !== 'undefined' ? localStorage.getItem('medisaha_user') : null;
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const userId = parsedUser?.id;

    const { register, handleSubmit, reset, formState: { errors } } = useForm<UpdateEmployeeInput>({
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            identityNo: '',
            title: '',
            password: '',
        },
    });

    const { data: profileData, isLoading: isFetching } = useGetEmployee(userId);
    const { mutateAsync: updateEmployeeMutation, isPending: isUpdating } = useUpdateEmployee();

    useEffect(() => {
        if (profileData) {
            reset({
                name: (profileData as any).name || '',
                email: (profileData as any).email || '',
                phone: (profileData as any).phone || '',
                identityNo: (profileData as any).identityNo || '',
                title: (profileData as any).title || '',
                password: '',
            });
        }
    }, [profileData, reset]);

    const onSubmit = async (formData: UpdateEmployeeInput) => {
        if (!userId) return;

        const payload: UpdateEmployeeInput = { ...formData };
        if (!payload.password) {
            delete payload.password;
        }

        try {
            const updated = await updateEmployeeMutation({ id: userId, data: payload });
            const newUserData = { ...parsedUser, ...(updated as Record<string, unknown>) };
            localStorage.setItem('medisaha_user', JSON.stringify(newUserData));

            reset({ ...formData, password: '' });
            queryClient.invalidateQueries({ queryKey: ['employee', userId] });
            toast.success('Profiliniz başarıyla güncellendi!');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Güncelleme sırasında bir hata oluştu.');
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 max-w-4xl space-y-6">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-900">Profil Bilgilerim</h2>
                    <p className="text-sm text-slate-500 mt-1">Kişisel bilgilerinizi buradan düzenleyebilir ve güncelleyebilirsiniz.</p>
                </div>

                {isFetching ? (
                    <FormSkeleton />
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-6">
                        <FormInput
                            label="E-Posta (Sistem Kimliği)"
                            type="email"
                            disabled
                            register={register('email')}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="Ad Soyad"
                                type="text"
                                register={register('name', { required: 'Ad Soyad zorunludur' })}
                                error={errors.name?.message as string}
                            />
                            <FormInput
                                label="Telefon Numarası"
                                type="text"
                                register={register('phone', { required: 'Telefon zorunludur' })}
                                error={errors.phone?.message as string}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                label="T.C. Kimlik Numarası"
                                type="text"
                                register={register('identityNo', { required: 'T.C. Kimlik zorunludur' })}
                                error={errors.identityNo?.message as string}
                            />
                            <FormInput
                                label="Unvan"
                                type="text"
                                register={register('title', { required: 'Unvan zorunludur' })}
                                error={errors.title?.message as string}
                            />
                        </div>

                        <FormInput
                            label="Yeni Şifre (İsteğe bağlı)"
                            type="password"
                            placeholder="Değiştirmek istemiyorsanız boş bırakın"
                            register={register('password')}
                        />

                        <button
                            type="submit"
                            disabled={isUpdating}
                            aria-label="Değişiklikleri Kaydet"
                            className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold py-3.5 px-8 rounded-2xl shadow-md shadow-emerald-600/20 transition-all duration-150 text-sm disabled:opacity-50 cursor-pointer"
                        >
                            {isUpdating ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                        </button>
                    </form>
                )}
            </main>
        </div>
    );
};