/**
 * @file InstitutionDashboard.tsx
 * @description Institution command center displaying aggregate operational counts, quick actions, and skeleton loading.
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetDashboardStats } from '../../hooks/useEmployees';
import { Sidebar } from '../Sidebar';
import { StatCardSkeleton } from '../../components/Skeleton';

export const InstitutionDashboard: React.FC = () => {
    const { data: stats, isLoading, error } = useGetDashboardStats();
    const [institutionName, setInstitutionName] = useState('Kurum Yönetim Merkezi');
    const [institutionEmail, setInstitutionEmail] = useState('');

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('medisaha_user');
            if (storedUser) {
                const user = JSON.parse(storedUser);
                const resolvedName = user.name || user.institutionName || user.title || user.companyName;

                if (resolvedName) {
                    setInstitutionName(resolvedName);
                } else if (user.email) {
                    const emailPrefix = user.email.split('@')[0];
                    setInstitutionName(emailPrefix.charAt(0).toUpperCase() + emailPrefix.slice(1) + ' Kurumu');
                }

                if (user.email) {
                    setInstitutionEmail(user.email);
                }
            }
        } catch {
            // Fallback gracefully on corrupt localStorage data
        }
    }, []);

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl">
                {/* Header Welcome Banner */}
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-all duration-200 hover:shadow-sm">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                            <span className="bg-sky-50 text-sky-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-sky-100/50 flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse"></span>
                                Kurumsal Operasyon Merkezi
                            </span>
                            {institutionEmail && (
                                <span className="text-xs text-slate-400 font-medium">
                                    {institutionEmail}
                                </span>
                            )}
                        </div>

                        <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5 flex-wrap">
                            <span>Hoş Geldiniz,</span>
                            <span className="text-sky-600">{institutionName}</span>
                        </h2>

                        <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
                            Sahanızdaki aktif personellerin konumlarını izleyin, hasta operasyonlarını yönetin ve görev akışlarını tek merkezden profesyonelce koordine edin.
                        </p>
                    </div>

                    <Link
                        to="/institution-panel/map"
                        aria-label="Saha Haritasını Aç"
                        className="bg-sky-600 hover:bg-sky-700 active:scale-95 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-sky-600/25 transition-all duration-200 flex items-center gap-2.5 text-sm shrink-0 hover:scale-[1.02]"
                    >
                        <span className="text-lg">🗺️</span>
                        Saha Haritasını Aç
                    </Link>
                </div>

                {error && (
                    <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium" role="alert">
                        Veriler yüklenirken bir hata oluştu. Lütfen bağlantınızı kontrol edin.
                    </div>
                )}

                {/* Dashboard Metrics Grid */}
                {isLoading ? (
                    <StatCardSkeleton count={5} />
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Toplam Çalışan</span>
                            <div className="flex items-baseline justify-between mt-4">
                                <span className="text-3xl font-extrabold text-slate-800">{stats?.totalEmployees || 0}</span>
                                <span className="text-2xl opacity-80" aria-hidden="true">👥</span>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-sky-100 shadow-sm bg-sky-50/20 flex flex-col justify-between relative overflow-hidden hover:border-sky-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <div className="flex justify-between items-start z-10">
                                <span className="text-xs font-semibold text-sky-600 uppercase tracking-wider">Sahadaki Aktif</span>
                                <span className="h-2.5 w-2.5 rounded-full bg-sky-500 animate-pulse"></span>
                            </div>
                            <div className="flex items-baseline justify-between mt-4 z-10">
                                <span className="text-3xl font-extrabold text-sky-600">{stats?.onShiftEmployees || 0}</span>
                                <span className="text-2xl opacity-80" aria-hidden="true">📍</span>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kayıtlı Hasta</span>
                            <div className="flex items-baseline justify-between mt-4">
                                <span className="text-3xl font-extrabold text-slate-800">{stats?.totalPatients || 0}</span>
                                <span className="text-2xl opacity-80" aria-hidden="true">🩺</span>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Bekleyen Görev</span>
                            <div className="flex items-baseline justify-between mt-4">
                                <span className="text-3xl font-extrabold text-amber-600">{stats?.pendingTasks || 0}</span>
                                <span className="text-2xl opacity-80" aria-hidden="true">⏳</span>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs flex flex-col justify-between hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tamamlanan Görev</span>
                            <div className="flex items-baseline justify-between mt-4">
                                <span className="text-3xl font-extrabold text-emerald-600">{stats?.completedTasks || 0}</span>
                                <span className="text-2xl opacity-80" aria-hidden="true">✅</span>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};