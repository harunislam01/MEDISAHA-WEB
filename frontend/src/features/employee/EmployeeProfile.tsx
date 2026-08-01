import React, { useEffect } from 'react';
import { Sidebar } from '../Sidebar';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { FormInput } from '../../components/FormInput';
import toast from 'react-hot-toast';

export const EmployeeProfile: React.FC = () => {
    const queryClient = useQueryClient();

    const storedUser = localStorage.getItem('medisaha_user');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const userId = parsedUser?.id;

    const { register, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            identityNo: '',
            title: '',
            password: ''
        }
    });

    const { data: profileData, isLoading: isFetching } = useQuery({
        queryKey: ['employeeProfile', userId],
        queryFn: async () => {
            const token = localStorage.getItem('medisaha_token');
            const response = await fetch(`http://localhost:3000/employees/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Profil yüklenemedi');
            return response.json();
        },
        enabled: !!userId,
    });

    useEffect(() => {
        if (profileData) {
            reset({
                name: profileData.name || '',
                email: profileData.email || '',
                phone: profileData.phone || '',
                identityNo: profileData.identityNo || '',
                title: profileData.title || '',
                password: ''
            });
        }
    }, [profileData, reset]);

    const updateMutation = useMutation({
        mutationFn: async (updateData: any) => {
            const token = localStorage.getItem('medisaha_token');
            const response = await fetch(`http://localhost:3000/employees/${userId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updateData)
            });
            if (!response.ok) throw new Error('Güncelleme başarısız oldu.');
            return response.json();
        },
        onSuccess: (updated) => {
            const newUserData = { ...parsedUser, ...updated };
            localStorage.setItem('medisaha_user', JSON.stringify(newUserData));

            reset(formValues => ({ ...formValues, password: '' }));

            queryClient.invalidateQueries({ queryKey: ['employeeProfile', userId] });
            toast.success('Profiliniz başarıyla güncellendi!');
        },
        onError: (err) => {
            console.error(err);
            toast.error('Güncelleme sırasında bir hata oluştu.');
        }
    });

    const onSubmit = (formData: any) => {
        const payload = { ...formData };
        if (!payload.password) {
            delete payload.password;
        }
        updateMutation.mutate(payload);
    };

    if (isFetching) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <main className="flex-1 p-8 flex items-center justify-center">
                    <p className="text-gray-500 font-medium animate-pulse">Profil yükleniyor...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8 max-w-4xl">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Profil Bilgilerim</h2>
                    <p className="text-sm text-gray-500 mt-1">Kişisel bilgilerinizi buradan düzenleyebilir ve veritabanında güncelleyebilirsiniz.</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">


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
                            register={register('name', { required: "Ad Soyad zorunludur" })}
                            error={errors.name?.message as string}
                        />
                        <FormInput
                            label="Telefon Numarası"
                            type="text"
                            register={register('phone', { required: "Telefon zorunludur" })}
                            error={errors.phone?.message as string}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormInput
                            label="T.C. Kimlik Numarası"
                            type="text"
                            register={register('identityNo', { required: "T.C. Kimlik zorunludur" })}
                            error={errors.identityNo?.message as string}
                        />
                        <FormInput
                            label="Unvan"
                            type="text"
                            register={register('title', { required: "Unvan zorunludur" })}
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
                        disabled={updateMutation.isPending}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
                    >
                        {updateMutation.isPending ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                    </button>
                </form>
            </main>
        </div>
    );
};