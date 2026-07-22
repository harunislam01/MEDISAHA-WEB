import React, { useState } from 'react';
import {
    useGetInstitutions,
    useCreateInstitution,
    useUpdateInstitution,
    useDeleteInstitution
} from '../../hooks/useInstitutions';
import { InstitutionFormModal } from './InstitutionsFormModal';

export const InstitutionsPage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInst, setSelectedInst] = useState<any>(null);

    // TanStack Query Kancaları
    const { data: institutions, isLoading, error } = useGetInstitutions();
    const createMutation = useCreateInstitution();
    const updateMutation = useUpdateInstitution();
    const deleteMutation = useDeleteInstitution();

    // Arama filtresi
    const filteredInstitutions = institutions?.filter((inst: any) =>
        inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inst.managerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inst.city.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Form Gönderildiğinde Tetiklenen Mantık (SOLID)
    const handleFormSubmit = async (formData: any) => {
        try {
            if (selectedInst) {
                // Güncelleme Modu
                await updateMutation.mutateAsync({
                    id: selectedInst.id,
                    data: formData,
                });
            } else {
                // Yeni Kurum Ekleme Modu
                await createMutation.mutateAsync(formData);
            }
            setIsModalOpen(false);
            setSelectedInst(null);
        } catch (err) {
            console.error('İşlem başarısız:', err);
        }
    };

    // Aktif/Pasif durumunu değiştirme
    const handleToggleActive = async (inst: any) => {
        try {
            await updateMutation.mutateAsync({
                id: inst.id,
                data: { isActive: !inst.isActive },
            });
        } catch (err) {
            console.error('Durum değiştirme başarısız:', err);
        }
    };

    // Kurum Silme
    const handleDelete = async (id: string) => {
        if (window.confirm('Bu kurumu silmek istediğinizden emin misiniz? Bağlı olan tüm veriler silinecektir!')) {
            try {
                await deleteMutation.mutateAsync(id);
            } catch (err) {
                console.error('Silme başarısız:', err);
            }
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <p className="text-gray-500 font-medium">Kurumlar yükleniyor, lütfen bekleyin...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-[50vh] items-center justify-center p-4">
                <p className="text-red-500 font-medium bg-red-50 p-4 rounded-xl border border-red-200">
                    Kurumlar yüklenirken bir hata oluştu. Lütfen sistem yöneticinizle iletişime geçin.
                </p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Üst Kısım: Başlık ve Ekle Butonu */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Kurum Yönetimi</h2>
                    <p className="text-sm text-gray-500">Sistemde aktif veya pasif durumdaki tüm sağlık kurumlarını yönetin.</p>
                </div>
                <button
                    onClick={() => {
                        setSelectedInst(null);
                        setIsModalOpen(true);
                    }}
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 shadow-md focus:ring-2 focus:ring-sky-200 cursor-pointer"
                >
                    + Yeni Kurum Ekle
                </button>
            </div>

            {/* Arama Barı */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                <input
                    type="text"
                    placeholder="Kurum adı, yetkili veya il/ilçe ile ara..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-md rounded-lg border border-gray-200 p-2.5 text-sm outline-hidden focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
            </div>

            {/* Kurumlar Tablosu */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <th className="p-4">Kurum Bilgisi</th>
                                <th className="p-4">Yetkili / Telefon</th>
                                <th className="p-4">Lokasyon</th>
                                <th className="p-4">Durum</th>
                                <th className="p-4 text-right">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                            {filteredInstitutions?.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">
                                        Arama kriterine uygun kurum bulunamadı.
                                    </td>
                                </tr>
                            ) : (
                                filteredInstitutions?.map((inst: any) => (
                                    <tr key={inst.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="p-4">
                                            <div className="font-semibold text-gray-900">{inst.name}</div>
                                            <div className="text-xs text-gray-400">Sisteme Giriş: {inst.users?.[0]?.email || '-'}</div>
                                        </td>
                                        <td className="p-4">
                                            <div className="font-medium text-gray-800">{inst.managerName}</div>
                                            <div className="text-xs text-gray-500">{inst.phone}</div>
                                        </td>
                                        <td className="p-4">
                                            <div>{inst.city}</div>
                                            <div className="text-xs text-gray-400">{inst.district}</div>
                                        </td>
                                        <td className="p-4">
                                            <button
                                                onClick={() => handleToggleActive(inst)}
                                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${inst.isActive
                                                    ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                                                    }`}
                                            >
                                                {inst.isActive ? 'Aktif' : 'Pasif'}
                                            </button>
                                        </td>
                                        <td className="p-4 text-right space-x-2">
                                            <button
                                                onClick={() => {
                                                    setSelectedInst(inst);
                                                    setIsModalOpen(true);
                                                }}
                                                className="px-3 py-1.5 text-xs font-semibold text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                                            >
                                                Düzenle
                                            </button>
                                            <button
                                                onClick={() => handleDelete(inst.id)}
                                                className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                            >
                                                Sil
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Form Modalı */}
            <InstitutionFormModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedInst(null);
                }}
                onSubmit={handleFormSubmit}
                initialData={selectedInst}
            />
        </div>
    );
};