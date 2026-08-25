/**
 * @file LoginPage.tsx
 * @description Authentication page providing login form and role-based redirect logic.
 */

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { loginSchema, type LoginFormData } from './schemas/auth.schema';
import { useLoginMutation } from '../../hooks/useAuthMutations';
import { FormInput } from '../../components/FormInput';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { mutate: login, isPending } = useLoginMutation();
    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = (data: LoginFormData) => {
        login(data, {
            onSuccess: (response) => {
                const role = response.user?.role;
                if (role === 'INSTITUTION') {
                    navigate('/institution-panel');
                } else if (role === 'EMPLOYEE') {
                    navigate('/employee-panel');
                } else if (role === 'ADMIN') {
                    navigate('/institutions');
                } else {
                    navigate('/');
                }
            },
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 font-sans">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-extrabold text-slate-900">MediSaha</h2>
                    <p className="text-sm text-slate-500">Saha Yönetim Sistemi</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <FormInput
                        label="E-posta"
                        type="email"
                        placeholder="ornek@medisaha.com"
                        register={register('email')}
                        error={errors.email?.message as string}
                    />

                    <FormInput
                        label="Şifre"
                        type="password"
                        placeholder="••••••"
                        register={register('password')}
                        error={errors.password?.message as string}
                    />

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-slate-400 cursor-pointer transition-colors"
                    >
                        {isPending ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;