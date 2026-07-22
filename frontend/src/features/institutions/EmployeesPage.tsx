import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import { InstitutionSidebar } from './InstitutionSidebar';
import {
    useGetEmployees,
    useCreateEmployee,
    useUpdateEmployee
} from '../../hooks/useEmployees';
import { EmployeeFormModal } from './EmployeeFormModal';
import { useQueryClient } from '@tanstack/react-query';

export const EmployeesPage: React.FC = () => {
    const { mutate: updateEmployee } = useUpdateEmployee();
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedEmp, setSelectedEmp] = useState<any>(null);
    const [unassignedEmps, setUnassignedEmps] = useState<any[]>([]); // ✅ En üste taşındı

    const { data: employees, isLoading, error } = useGetEmployees();
    const createMutation = useCreateEmployee();
    const updateMutation = useUpdateEmployee();

    // ✅ En üste taşındı ve her renderda sırasını koruması sağlandı
    useEffect(() => {
        axiosInstance.get('/employees/unassigned')
            .then((res) => {
                // Gelen verinin gerçekten bir dizi (array) olduğunu doğrula
                if (Array.isArray(res.data)) {
                    setUnassignedEmps(res.data);
                } else {
                    console.warn("Boştaki çalışanlar array formatında gelmedi:", res.data);
                }
            })
            .catch((err) => {
                console.error("Boştaki çalışanlar API hatası:", err);
            });
    }, []); // 👈 Bağımlılık dizisini boş bırakarak sayfa ilk açıldığında 1 kez çalışmasını sağla

    const handleFormSubmit = async (formData: any) => {
        try {
            if (selectedEmp) {
                // Düzenleme/Güncelleme işlemi
                await updateMutation.mutateAsync({
                    id: selectedEmp.id,
                    data: {
                        email: formData.email,
                        password: formData.password || undefined,
                    },
                });
            } else {
                // Yeni çalışan oluşturma
                await createMutation.mutateAsync(formData);
            }
            setIsModalOpen(false);
            setSelectedEmp(null);
        } catch (err) {
            console.error('İşlem başarısız:', err);
        }
    };



    const handleToggleActive = (employeeId: string, currentStatus: boolean) => {
        updateEmployee({
            id: employeeId,
            data: { isActive: !currentStatus } // Mevcut durumun tersini veritabanına gönderiyoruz
        });
    };

    const handleAssignEmployee = async (employeeId: string) => {
        if (!employeeId) return;
        try {
            await axiosInstance.post(`/employees/assign/${employeeId}`);
            // Listeleri güncelle
            queryClient.invalidateQueries({ queryKey: ['employees'] });
            alert('Çalışan başarıyla kurumunuza atandı!');
        } catch (err) {
            alert('Atama işlemi başarısız oldu.');
        }
    };

    // Erken Dönüşler (Early Returns) artık tüm hook'lardan SONRA tanımlı:
    if (isLoading) {
        return (
            <div className="flex min-h-screen">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50">
                    <p className="text-gray-500">Çalışanlar yükleniyor...</p>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center bg-gray-50">
                    <p className="text-red-500 bg-red-50 p-4 rounded-xl border border-red-200">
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
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Çalışan Yönetimi</h2>
                        <p className="text-sm text-gray-500">Kurumunuza bağlı saha çalışanlarını (EMPLOYEE) tanımlayın ve yönetin.</p>
                    </div>

                    {/* ✅ JSX içindeki yorum satırı hatası düzeltildi ve butonlar sarmalandı */}
                    <div className="flex gap-4 items-center">
                        <select
                            onChange={(e) => handleAssignEmployee(e.target.value)}
                            className="rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white"
                        >
                            <option value="">-- Boştaki Çalışanlardan Ata --</option>
                            {unassignedEmps.map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.name || emp.email}
                                </option>
                            ))}
                        </select>

                        <button
                            onClick={() => { setSelectedEmp(null); setIsModalOpen(true); }}
                            className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 shadow-md cursor-pointer"
                        >
                            + Sıfırdan Çalışan Ekle
                        </button>
                    </div>
                </div>

                {/* Çalışan Tablosu */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    <th className="p-4">Çalışan E-postası</th>
                                    <th className="p-4">Kayıt Tarihi</th>
                                    <th className="p-4">Hesap Durumu</th>
                                    <th className="p-4 text-right">İşlemler</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-y-gray-50 text-sm text-gray-700">
                                {employees?.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-gray-400">
                                            Henüz tanımlanmış bir kurum çalışanınız bulunmuyor.
                                        </td>
                                    </tr>
                                ) : (
                                    employees?.map((emp: any) => (
                                        <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4 font-medium text-gray-900">{emp.email}</td>
                                            <td className="p-4 text-gray-500">
                                                {new Date(emp.createdAt).toLocaleDateString('tr-TR')}
                                            </td>
                                            <td className="p-4">
                                                <button
                                                    onClick={() => handleToggleActive(emp.id, emp.isActive)}
                                                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${emp.isActive
                                                        ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                                        : 'bg-red-50 text-red-700 hover:bg-red-100'
                                                        }`}
                                                >
                                                    {emp.isActive ? 'Aktif' : 'Pasif'}
                                                </button>
                                            </td>
                                            <td className="p-4 text-right space-x-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedEmp(emp);
                                                        setIsModalOpen(true);
                                                    }}
                                                    className="px-3 py-1.5 text-xs font-semibold text-sky-600 hover:bg-sky-50 rounded-lg cursor-pointer"
                                                >
                                                    Düzenle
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

            <EmployeeFormModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedEmp(null);
                }}
                onSubmit={handleFormSubmit}
                initialData={selectedEmp}
            />
        </div>
    );
};