import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetDashboardStats } from '../../hooks/useEmployees';
import { InstitutionSidebar } from './InstitutionSidebar';

export const InstitutionDashboard: React.FC = () => {
    const { data: stats, isLoading, error } = useGetDashboardStats();
    const [institutionName, setInstitutionName] = useState('Kurum Yönetim Merkezi');
    const [institutionEmail, setInstitutionEmail] = useState('');

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('medisaha_user');
            if (storedUser) {
                const user = JSON.parse(storedUser);

                // Login sayfasından gelen user objesindeki olası kurum adı alanları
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
        } catch (e) {
            console.error("Kurum adı okunurken hata oluştu:", e);
        }
    }, []);

    if (isLoading) {
        return (
            <div className="flex min-h-screen">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50">
                    <p className="text-gray-500 font-medium animate-pulse">Kurum paneli yükleniyor...</p>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50 p-6">
                    <p className="text-red-500 bg-red-50 p-4 rounded-xl border border-red-200 font-medium">
                        Veriler yüklenirken hata oluştu. Lütfen bağlantınızı kontrol edin.
                    </p>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">

                {/* KURUMSAL KARŞILAMA BANNERI */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <span className="bg-sky-50 text-sky-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-sky-100/50 flex items-center gap-1.5">
                                <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse"></span>
                                Kurumsal Operasyon Merkezi
                            </span>
                            {institutionEmail && (
                                <span className="text-xs text-gray-400 font-medium">
                                    {institutionEmail}
                                </span>
                            )}
                        </div>

                        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3 flex-wrap">
                            <span>Hoş Geldiniz,</span>
                            {/* Çizgiler tamamen kaldırıldı, temiz ve şık duruş */}
                            <span className="text-sky-600">{institutionName}</span>
                        </h2>

                        <p className="text-sm text-gray-500 max-w-2xl">
                            Sahanızdaki aktif personellerin konumlarını izleyin, hasta operasyonlarını yönetin ve görev akışlarını tek merkezden profesyonelce koordine edin.
                        </p>
                    </div>

                    <Link
                        to="/institution-panel/map"
                        className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-3.5 px-7 rounded-2xl shadow-lg shadow-sky-600/25 transition-all flex items-center gap-2.5 text-sm shrink-0 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <span className="text-lg">🗺️</span>
                        Saha Haritasını Aç
                    </Link>
                </div>

                {/* İstatistik Kartları Izgarası (Grid) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between hover:border-gray-200 transition-all">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Toplam Çalışan</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-slate-800">{stats?.totalEmployees || 0}</span>
                            <span className="text-2xl opacity-80">👥</span>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-sky-100 shadow-sm bg-sky-50/20 flex flex-col justify-between relative overflow-hidden hover:border-sky-200 transition-all">
                        <div className="flex justify-between items-start z-10">
                            <span className="text-xs font-semibold text-sky-600 uppercase tracking-wider">Sahadaki Aktif</span>
                            <span className="h-2.5 w-2.5 rounded-full bg-sky-500 animate-pulse"></span>
                        </div>
                        <div className="flex items-baseline justify-between mt-4 z-10">
                            <span className="text-3xl font-extrabold text-sky-600">{stats?.onShiftEmployees || 0}</span>
                            <span className="text-2xl opacity-80">📍</span>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between hover:border-gray-200 transition-all">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Kayıtlı Hasta</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-slate-800">{stats?.totalPatients || 0}</span>
                            <span className="text-2xl opacity-80">🩺</span>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between hover:border-gray-200 transition-all">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Bekleyen Görev</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-amber-600">{stats?.pendingTasks || 0}</span>
                            <span className="text-2xl opacity-80">⏳</span>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between hover:border-gray-200 transition-all">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tamamlanan Görev</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-emerald-600">{stats?.completedTasks || 0}</span>
                            <span className="text-2xl opacity-80">✅</span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};