import React from 'react';
import { useGetDashboardStats } from '../../hooks/useEmployees';
import { InstitutionSidebar } from './InstitutionSidebar';


export const InstitutionDashboard: React.FC = () => {
    const { data: stats, isLoading, error } = useGetDashboardStats();

    if (isLoading) {
        return (
            <div className="flex min-h-screen">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50">
                    <p className="text-gray-500 font-medium">İstatistikler yükleniyor...</p>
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
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Kurum Genel Durumu</h2>
                    <p className="text-sm text-gray-500">Sahanızdaki güncel operasyonel verileri buradan takip edebilirsiniz.</p>
                </div>

                {/* İstatistik Kartları Izgarası (Grid) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Çalışan Kartı */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Toplam Çalışan</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-slate-800">{stats?.totalEmployees || 0}</span>
                            <span className="text-2xl">👥</span>
                        </div>
                    </div>

                    {/* Hasta Kartı */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Toplam Hasta</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-slate-800">{stats?.totalPatients || 0}</span>
                            <span className="text-2xl">🩺</span>
                        </div>
                    </div>

                    {/* Bekleyen Görev Kartı */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Bekleyen Görev</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-amber-600">{stats?.pendingTasks || 0}</span>
                            <span className="text-2xl">⏳</span>
                        </div>
                    </div>

                    {/* Tamamlanan Görev Kartı */}
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
                        <span className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Tamamlanan Görev</span>
                        <div className="flex items-baseline justify-between mt-4">
                            <span className="text-3xl font-extrabold text-emerald-600">{stats?.completedTasks || 0}</span>
                            <span className="text-2xl">✅</span>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};