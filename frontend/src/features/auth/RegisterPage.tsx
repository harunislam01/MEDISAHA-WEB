import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from 'react-router-dom';
import axios from "axios";
import { registerSchema } from "./schemas/auth.schema";
import type { RegisterFormData } from "./schemas/auth.schema";
import { useRegisterMutation } from "../../hooks/useAuthMutations";

const RegisterPage: React.FC = () => {
    const { mutate: registerUser, isPending } = useRegisterMutation();
    const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema)
    });
    console.log("Zod Validasyon Hataları:", errors);

    const onSubmit = (data: RegisterFormData) => {
        console.log("1. Zod onayı geçti, onSubmit tetiklendi! Gelen ham veri:", data);

        try {
            const systemRole = (data.role === 'DOCTOR' || data.role === 'NURSE')
                ? 'EMPLOYEE'
                : data.role;

            const payload = {
                ...data,
                role: systemRole
            };

            console.log("2. Backend'e gönderilecek dönüştürülmüş paket (Payload):", payload);

            // İstek atılıyor
            registerUser(payload);

            console.log("3. registerUser fonksiyonu çağrıldı!");
        } catch (err) {
            console.error("HATA: onSubmit içinde bir şeyler ters gitti:", err);
        }
    };



    // Kurum listesini çekip state'e veya select'e dolduruyoruz
    const [institutions, setInstitutions] = useState<any[]>([]);

    // Aktif kurumları yükleyen istek

    useEffect(() => {
        // Backend URL'ini doğrudan ham axios ile tetikle (Örn: http://localhost:3000 veya çevre değişkenin)
        // endpoint prefix'ine dikkat et: '/api/institutions/public' veya '/institutions/public'
        axios.get('http://localhost:3000/institutions/public')
            .then((res) => {
                setInstitutions(res.data);
            })
            .catch((err) => {
                console.error("Ham axios ile de kurumlar çekilemedi:", err);
            });
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                <div className="text-center mb-6">
                    <h2 className="text-3xl font-extrabold text-slate-900">MediSaha</h2>
                    <p className="text-sm text-slate-500">Sisteme Yeni Kullanıcı Kaydı</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700">Ad Soyad</label>
                        <input
                            {...register('fullname')}
                            type="text"
                            placeholder="Ahmet Yılmaz"
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                        />
                        {errors.fullname && <p className="mt-1 text-xs text-red-500">{errors.fullname.message}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700">E-posta</label>
                        <input
                            {...register('email')}
                            type="email"
                            placeholder="ahmet@medisaha.com"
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

                    <div>
                        <label className="block text-sm font-medium text-slate-700">Sistem Rolü</label>
                        <select
                            {...register('role')}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                        >
                            <option value="">Rol Seçiniz</option>
                            {/* Doktor/Hemşire yerine sistemin tanıdığı ana saha çalışanı rolü: */}
                            <option value="DOCTOR">Doktor</option>
                            <option value="NURSE">Hemşire</option>
                            <option value="PATIENT">Hasta / Hasta Yakını</option>
                            <option value="ADMIN">Yönetici</option>
                        </select>
                        {errors.role && <p className="mt-1 text-xs text-red-500">{errors.role.message}</p>}
                    </div>

                    {/* // Formda select alanı: */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Bağlı Olacağınız Sağlık Kurumu</label>
                        <select
                            {...register('institutionId')}
                            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-hidden focus:border-sky-500"
                        >
                            <option value="">Seçiniz (Opsiyonel / Bağımsız)</option>
                            {institutions.map((inst: any) => (
                                <option key={inst.id} value={inst.id}>
                                    {inst.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:bg-slate-400 cursor-pointer"
                    >
                        {isPending ? 'Kayıt Yapılıyor...' : 'Kayıt Ol'}
                    </button>
                </form>

                <p className="text-center text-sm text-slate-600 mt-4">
                    Zaten hesabınız var mı?{' '}
                    <Link to="/login" className="font-medium text-sky-600 hover:text-sky-500">Giriş Yap</Link>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;