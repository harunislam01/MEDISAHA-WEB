/**
 * @file LoginPage.tsx
 * @description Authentication page providing login form and role-based redirect logic with accessible inputs and animations.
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
            <div className="max-w-md w-full bg-white p-8 md:p-10 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 transition-all duration-200">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center h-30 w-30 rounded-2xl bg-sky-50 text-sky-600 font-extrabold text-2xl mb-3 shadow-xs">
                        <img src="/logo.png" alt="logo" />
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">MediSaha</h1>
                    <p className="text-sm text-slate-500 mt-1">Saha Sağlık Hizmetleri Yönetim Portalı</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <FormInput
                        label="E-posta Adresi"
                        type="email"
                        placeholder="ornek@medisaha.com"
                        register={register('email')}
                        error={errors.email?.message as string}
                    />

                    <FormInput
                        label="Giriş Şifresi"
                        type="password"
                        placeholder="••••••••"
                        register={register('password')}
                        error={errors.password?.message as string}
                    />

                    <button
                        type="submit"
                        disabled={isPending}
                        aria-label="Sisteme Giriş Yap"
                        className="w-full flex justify-center py-3.5 px-4 rounded-2xl shadow-lg shadow-sky-600/25 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 active:scale-95 disabled:bg-slate-400 cursor-pointer transition-all duration-150 hover:scale-[1.01]"
                    >
                        {isPending ? (
                            <span className="flex items-center gap-2">
                                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Giriş Yapılıyor...
                            </span>
                        ) : (
                            'Giriş Yap'
                        )}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                    <p className="text-xs text-slate-400 font-medium">
                        MediSaha Sağlık Bilişim Sistemleri © {new Date().getFullYear()}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;