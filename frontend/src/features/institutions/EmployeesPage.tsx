import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InstitutionSidebar } from './InstitutionSidebar';
import {
    useGetEmployees,
    useUpdateEmployee
} from '../../hooks/useEmployees';

export const EmployeesPage: React.FC = () => {
    const navigate = useNavigate();
    const { mutate: updateEmployee } = useUpdateEmployee();
    const { data: employees, isLoading, error } = useGetEmployees();

    const [searchQuery, setSearchQuery] = useState('');

    // Hesap Durumu (isActive) değiştirme
    const handleToggleActive = (employeeId: string, currentStatus: boolean) => {
        updateEmployee({
            id: employeeId,
            data: { isActive: !currentStatus }
        });
    };

    // Mesai Durumu (isOnShift) değiştirme
    const handleToggleShift = (employeeId: string, currentShiftStatus: boolean) => {
        updateEmployee({
            id: employeeId,
            data: { isOnShift: !currentShiftStatus }
        });
    };

    // Listeyi Arama Metnine Göre Filtreleme
    const filteredEmployees = (employees || []).filter((emp: any) =>
        emp.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isLoading) {
        return (
            <div className="flex min-h-screen">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50">
                    <p className="text-gray-500 font-medium">Çalışanlar yükleniyor...</p>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50">
                    <p className="text-red-500 bg-red-50 p-4 rounded-xl border border-red-200 font-medium">
                        Çalışanlar yüklenirken bir sorun oluştu.
                    </p>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">

                {/* Üst Başlık ve Arama / Ekleme Alanı */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Çalışan Yönetimi</h2>
                        <p className="text-sm text-gray-500">Kurumunuza bağlı saha çalışanlarını tanımlayın ve yönetin.</p>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Arama Çubuğu */}
                        <div className="w-64">
                            <input
                                type="text"
                                placeholder="İsim veya e-posta ile ara..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-sky-500 shadow-xs"
                            />
                        </div>
                    </div>
                </div>

                {/* Çalışan Tablosu */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    <th className="p-4">Çalışan Bilgisi</th>
                                    <th className="p-4">İletişim</th>
                                    <th className="p-4">Hesap Durumu</th>
                                    <th className="p-4">Mesai (Saha) Durumu</th>
                                    <th className="p-4 text-right">İşlemler</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                                {filteredEmployees.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400">
                                            Aramanıza uygun çalışan bulunamadı.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEmployees.map((emp: any) => (
                                        <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                                            {/* Çalışan Adı & Unvan (Tıklanınca Detaya Gider) */}
                                            <td
                                                className="p-4 cursor-pointer hover:text-sky-600"
                                                onClick={() => navigate(`/institution-panel/employees/${emp.id}`)}
                                            >
                                                <div className="font-medium text-gray-900 hover:text-sky-600">{emp.name || 'İsimsiz Çalışan'}</div>
                                                <div className="text-xs text-sky-600 font-semibold">{emp.title || 'Unvan Yok'}</div>
                                            </td>

                                            {/* İletişim */}
                                            <td className="p-4">
                                                <div className="text-gray-900">{emp.phone || '-'}</div>
                                                <div className="text-xs text-gray-500">{emp.email}</div>
                                            </td>

                                            {/* Hesap Durumu (isActive) */}
                                            <td className="p-4">
                                                <button
                                                    onClick={() => handleToggleActive(emp.id, emp.isActive)}
                                                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${emp.isActive
                                                        ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                                                        }`}
                                                >
                                                    {emp.isActive ? 'Hesap Açık' : 'Hesap Kapalı'}
                                                </button>
                                            </td>

                                            {/* Mesai Durumu (isOnShift) */}
                                            <td className="p-4">
                                                <button
                                                    onClick={() => handleToggleShift(emp.id, emp.isOnShift)}
                                                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${emp.isOnShift
                                                        ? 'bg-sky-50 text-sky-700 hover:bg-sky-100 ring-1 ring-sky-600/20'
                                                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    <span className={`mr-1.5 h-2 w-2 rounded-full ${emp.isOnShift ? 'bg-sky-500 animate-pulse' : 'bg-gray-400'}`}></span>
                                                    {emp.isOnShift ? 'Sahada (Aktif)' : 'Paydosta'}
                                                </button>
                                            </td>

                                            {/* İşlemler: Detay Butonu */}
                                            <td className="p-4 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/institution-panel/employees/${emp.id}`)}
                                                    className="px-3 py-1.5 text-xs font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
                                                >
                                                    Detay →
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
};