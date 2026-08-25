/**
 * @file EmployeeFinance.tsx
 * @description View showing completed task earnings and calculated payroll metrics for the logged-in employee.
 */

import React from 'react';
import { Sidebar } from '../Sidebar';
import { useQuery } from '@tanstack/react-query';
import { getEmployeeTasks } from '../../api/employees.api';
import { DataTable, type Column } from '../../components/DataTable';
import { UNIT_TASK_EARNING_PRICE } from '../../constants/app.constants';

interface FinanceTaskItem {
    id: string;
    title?: string;
    description?: string;
    status: string;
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

    const totalEarnings = completedTasks.length * UNIT_TASK_EARNING_PRICE;

    const tableColumns: Column<FinanceTaskItem>[] = [
        {
            header: 'Görev Detayı',
            cell: (task) => <span className="font-medium text-gray-800">{task.description || task.title || 'Saha Operasyonu'}</span>,
        },
        {
            header: 'Tamamlanma Tarihi',
            cell: (task) => <span className="text-gray-500">{new Date(task.updatedAt || task.createdAt || '').toLocaleDateString('tr-TR')}</span>,
        },
        {
            header: 'Birim Tutar',
            cell: () => <span className="text-emerald-600 font-bold">{UNIT_TASK_EARNING_PRICE} TL</span>,
        },
        {
            header: 'Durum',
            cell: () => (
                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold">
                    Onaylandı
                </span>
            ),
            className: 'text-right',
        },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Finans & Kazanç Tablosu</h2>
                    <p className="text-sm text-gray-500 mt-1">Veritabanı tabanlı anlık hakediş ve prim dökümünüz.</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-medium">
                        {(error as Error)?.message || 'Veriler yüklenirken bir hata oluştu.'}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Toplam Tamamlanan Görev</span>
                        <p className="text-3xl font-extrabold text-slate-800 mt-4">{completedTasks.length}</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm bg-emerald-50/20 flex flex-col justify-between">
                        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Toplam Hakediş (Kazanç)</span>
                        <p className="text-3xl font-extrabold text-emerald-600 mt-4">{totalEarnings} TL</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Mali Durum</span>
                        <p className="text-sm font-bold text-emerald-600 mt-4 flex items-center gap-2">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Kurumla Senkronize
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100">
                        <h3 className="font-bold text-gray-900">Prim Hesaplama Dökümü</h3>
                    </div>

                    <DataTable
                        columns={tableColumns}
                        data={completedTasks}
                        isLoading={isLoading}
                        emptyMessage="Veritabanında onaylanmış / tamamlanmış göreviniz bulunmuyor."
                    />
                </div>
            </main>
        </div>
    );
};