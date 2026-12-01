/**
 * @file EmployeeFinance.tsx
 * @description View showing completed task earnings and calculated payroll metrics for the logged-in employee with skeleton support.
 */

import React from 'react';
import { Sidebar } from '../Sidebar';
import { useQuery } from '@tanstack/react-query';
import { getEmployeeTasks } from '../../api/employees.api';
import { DataTable, type Column } from '../../components/DataTable';
import { getTaskCommission, SERVICE_TYPE_SHORT_LABELS } from '../../constants/app.constants';
import { StatCardSkeleton } from '../../components/Skeleton';

interface FinanceTaskItem {
    id: string;
    title?: string;
    description?: string;
    status: string;
    serviceType?: string;
    completedAt?: string | null;
    updatedAt?: string;
    createdAt?: string;
}

export const EmployeeFinance: React.FC = () => {
    const storedUser = typeof window !== 'undefined' ? localStorage.getItem('medisaha_user') : null;
    const user = storedUser ? JSON.parse(storedUser) : null;

    const {
        data: tasks = [],
        isLoading,
        error,
    } = useQuery({
        queryKey: ['employeeFinanceTasks', user?.id],
        queryFn: () => {
            if (!user?.id) throw new Error('Oturum bilgisi bulunamadı.');
            return getEmployeeTasks(user.id);
        },
        enabled: !!user?.id,
    });

    const completedTasks = (tasks as FinanceTaskItem[]).filter((t) => {
        const status = (t.status || '').toUpperCase();
        return status === 'COMPLETED' || status === 'TAMAMLANDI';
    });

    // Hakediş, her görevin hizmet türüne göre hesaplanır (serum, pansuman, fizik tedavi... farklı oranlar).
    const totalEarnings = completedTasks.reduce((sum, task) => sum + getTaskCommission(task.serviceType), 0);

    const tableColumns: Column<FinanceTaskItem>[] = [
        {
            header: 'Görev Detayı',
            cell: (task) => <span className="font-semibold text-slate-800">{task.description || task.title || 'Saha Operasyonu'}</span>,
        },
        {
            header: 'Hizmet Türü',
            cell: (task) => (
                <span className="bg-sky-50 text-sky-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {(task.serviceType && SERVICE_TYPE_SHORT_LABELS[task.serviceType]) || 'Diğer'}
                </span>
            ),
        },
        {
            header: 'Tamamlanma Tarihi',
            cell: (task) => <span className="text-slate-400 text-xs">{new Date(task.completedAt || task.updatedAt || task.createdAt || '').toLocaleDateString('tr-TR')}</span>,
        },
        {
            header: 'Birim Tutar',
            cell: (task) => <span className="text-emerald-600 font-extrabold">{getTaskCommission(task.serviceType)} TL</span>,
        },
        {
            header: 'Durum',
            cell: () => (
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold border border-emerald-200/50">
                    Onaylandı
                </span>
            ),
            className: 'text-right',
        },
    ];

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-900">Finans & Kazanç Tablosu</h2>
                    <p className="text-sm text-slate-500 mt-1">Veritabanı tabanlı anlık hakediş ve prim dökümünüz.</p>
                </div>

                {error && (
                    <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-medium" role="alert">
                        {(error as Error)?.message || 'Veriler yüklenirken bir hata oluştu.'}
                    </div>
                )}

                {isLoading ? (
                    <StatCardSkeleton count={3} />
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Toplam Tamamlanan Görev</span>
                            <p className="text-3xl font-extrabold text-slate-800 mt-4">{completedTasks.length}</p>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-xs bg-emerald-50/20 flex flex-col justify-between hover:border-emerald-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Toplam Hakediş (Kazanç)</span>
                            <p className="text-3xl font-extrabold text-emerald-600 mt-4">{totalEarnings} TL</p>
                        </div>

                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs flex flex-col justify-between hover:border-slate-200 hover:shadow-md hover:scale-[1.01] transition-all duration-200">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mali Durum</span>
                            <p className="text-sm font-bold text-emerald-600 mt-4 flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                Kurumla Senkronize
                            </p>
                        </div>
                    </div>
                )}

                <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="font-bold text-slate-900 text-lg">Prim Hesaplama Dökümü</h3>
                    </div>

                    <DataTable
                        columns={tableColumns}
                        data={completedTasks}
                        isLoading={isLoading}
                        emptyMessage="Veritabanında onaylanmış / tamamlanmış göreviniz bulunmuyor."
                        ariaLabel="Prim kazanç tablosu"
                    />
                </div>
            </main>
        </div>
    );
};