/**
 * @file EmployeesPage.tsx
 * @description Institution view for listing and searching employees, toggling active and shift statuses.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../Sidebar';
import { useGetEmployees, useUpdateEmployee } from '../../hooks/useEmployees';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormInput } from '../../components/FormInput';
import { DataTable } from '../../components/DataTable';
import type { Column } from '../../components/DataTable';

export const EmployeeDataSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    title: z.string().optional(),
    isActive: z.boolean(),
    isOnShift: z.boolean(),
}).passthrough();

export type EmployeeData = z.infer<typeof EmployeeDataSchema>;

export const EmployeesPage: React.FC = () => {
    const navigate = useNavigate();
    const { mutate: updateEmployee } = useUpdateEmployee();
    const { data: employees, isLoading, error } = useGetEmployees();

    const { register, watch } = useForm({
        defaultValues: { search: '' },
    });
    const searchQuery = watch('search');

    const handleToggleActive = (employeeId: string, currentStatus: boolean) => {
        updateEmployee({
            id: employeeId,
            data: { isActive: !currentStatus },
        });
    };

    const handleToggleShift = (employeeId: string, currentShiftStatus: boolean) => {
        updateEmployee({
            id: employeeId,
            data: { isOnShift: !currentShiftStatus },
        });
    };

    const typedEmployees = (employees || []) as unknown as EmployeeData[];

    const filteredEmployees = typedEmployees.filter((emp) =>
        (emp.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (emp.email || '').toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const tableColumns: Column<EmployeeData>[] = [
        {
            header: 'Çalışan Bilgisi',
            cell: (emp) => (
                <div>
                    <div className="font-medium text-gray-900">{emp.name || 'İsimsiz Çalışan'}</div>
                    <div className="text-xs text-sky-600 font-semibold">{emp.title || 'Unvan Yok'}</div>
                </div>
            ),
        },
        {
            header: 'İletişim',
            cell: (emp) => (
                <div>
                    <div className="text-gray-900">{emp.phone || '-'}</div>
                    <div className="text-xs text-gray-500">{emp.email}</div>
                </div>
            ),
        },
        {
            header: 'Hesap Durumu',
            cell: (emp) => (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleToggleActive(emp.id, emp.isActive);
                    }}
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        emp.isActive ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                >
                    {emp.isActive ? 'Hesap Açık' : 'Hesap Kapalı'}
                </button>
            ),
        },
        {
            header: 'Mesai (Saha) Durumu',
            cell: (emp) => (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleToggleShift(emp.id, emp.isOnShift);
                    }}
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        emp.isOnShift ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 ring-1 ring-sky-600/20' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                    <span className={`mr-1.5 h-2 w-2 rounded-full ${emp.isOnShift ? 'bg-sky-500 animate-pulse' : 'bg-gray-400'}`}></span>
                    {emp.isOnShift ? 'Sahada (Aktif)' : 'Paydosta'}
                </button>
            ),
        },
        {
            header: 'İşlemler',
            className: 'text-right',
            cell: (emp) => (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/institution-panel/employees/${emp.id}`);
                    }}
                    className="px-3 py-1.5 text-xs font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                >
                    Detay →
                </button>
            ),
        },
    ];

    if (error) {
        return (
            <div className="flex min-h-screen">
                <Sidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50">
                    <p className="text-red-500 bg-red-50 p-4 rounded-xl border border-red-200 font-medium">
                        Çalışanlar yüklenirken bir sorun oluştu.
                    </p>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Çalışan Yönetimi</h2>
                        <p className="text-sm text-gray-500">Kurumunuza bağlı saha çalışanlarını tanımlayın ve yönetin.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-64">
                            <FormInput
                                label=""
                                type="text"
                                placeholder="İsim veya e-posta ile ara..."
                                register={register('search')}
                            />
                        </div>
                    </div>
                </div>
                <DataTable
                    columns={tableColumns}
                    data={filteredEmployees}
                    isLoading={isLoading}
                    emptyMessage="Aramanıza uygun çalışan bulunamadı."
                    onRowClick={(row) => navigate(`/institution-panel/employees/${row.id}`)}
                />
            </main>
        </div>
    );
};