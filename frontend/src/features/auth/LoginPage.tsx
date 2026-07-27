import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom'; // YENİ: useNavigate eklendi
import { loginSchema } from "./schemas/auth.schema";
import type { LoginFormData } from "./schemas/auth.schema";
import { useLoginMutation } from "../../hooks/useAuthMutations";

const LoginPage: React.FC = () => {
    const navigate = useNavigate(); // YENİ
    const { mutate: login, isPending } = useLoginMutation();
    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema)
    });

    const onSubmit = (data: LoginFormData) => {
        // YENİ: Giriş başarılı olunca role göre yönlendirme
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
                    navigate('/'); // Varsayılan durum
                }
            }
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-extrabold text-slate-900">MediSaha</h2>
                    <p className="text-sm text-slate-500">Saha Yönetim Sistemi</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">E-posta</label>
                        <input
                            {...register('email')}
                            type="email"
                            placeholder="ornek@medisaha.com"
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                        />
                        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Şifre</label>
                        <input
                            {...register('password')}
                            type="password"
                            placeholder="••••••"
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                        />
                        {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-slate-400 cursor-pointer transition-colors"
                    >
                        {isPending ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                    </button>
                </form>

                {/* <p className="text-center text-sm text-slate-600 mt-4">
                    Hesabınız yok mu?{' '}
                    <Link to="/register" className="font-medium text-sky-600 hover:text-sky-500">Kayıt Ol</Link>
                </p> */}
            </div>
        </div>
    );
};

export default LoginPage;