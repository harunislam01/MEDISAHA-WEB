import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InstitutionSidebar } from '../institutions/InstitutionSidebar';
import { useGetEmployee, useUpdateEmployee } from '../../hooks/useEmployees';
import axiosInstance from '../../api/axios'; // Görevleri çekmek ve silmek için mevcut axios instance'ın

export const EmployeeDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // React Query ile veriyi çekiyoruz (Senin yazdığın hook)
    const { data: employee, isLoading: isEmpLoading } = useGetEmployee(id);
    const { mutateAsync: updateEmployeeMutation } = useUpdateEmployee();

    // Görevler için state
    const [tasks, setTasks] = useState<any[]>([]);
    const [isTasksLoading, setIsTasksLoading] = useState(true);
    const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

    // Form state'leri (Düzenleme için)
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');

    // Veritabanından (React Query'den) veri geldiğinde form kutularını otomatik doldur
    useEffect(() => {
        if (employee) {
            setName(employee.name || employee.firstName + ' ' + employee.lastName || '');
            setEmail(employee.email || '');
            setPhone(employee.phone || '');
        }
    }, [employee]);

    // Çalışanın görev geçmişini çek
    useEffect(() => {
        const fetchTasks = async () => {
            if (!id) return;
            try {
                setIsTasksLoading(true);
                const res = await axiosInstance.get(`/tasks/employee/${id}`);
                setTasks(Array.isArray(res.data) ? res.data : (res.data.data || []));
            } catch (err) {
                console.error("Görevler yüklenemedi", err);
            } finally {
                setIsTasksLoading(false);
            }
        };
        fetchTasks();
    }, [id]);

    // Bilgileri Güncelle
    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        try {
            await updateEmployeeMutation({
                id,
                data: { name, email, phone }
            });
            alert('Çalışan bilgileri başarıyla güncellendi.');
        } catch (err) {
            console.error('Güncelleme hatası:', err);
            alert('Güncelleme sırasında hata oluştu.');
        }
    };

    // Çalışanı Tamamen Sil
    const handleDelete = async () => {
        if (!window.confirm("Bu çalışanı ve ilişkili tüm verilerini silmek istediğinize emin misiniz?")) return;
        try {
            await axiosInstance.delete(`/employees/${id}`);
            alert('Çalışan başarıyla sistemden silindi.');
            navigate('/institution-panel/employees');
        } catch (err) {
            console.error('Silme hatası:', err);
            alert('Silme işleminde hata oluştu.');
        }
    };

    // Yüklenme ekranı
    if (isEmpLoading) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <InstitutionSidebar />
                <main className="flex-1 flex items-center justify-center">
                    <span className="text-gray-500 font-medium">Personel bilgileri yükleniyor...</span>
                </main>
            </div>
        );
    }

    const completedTasks = tasks.filter(t => t.status === 'COMPLETED' || t.status === 'TAMAMLANDI');
    const totalEarnings = completedTasks.length * 250; // Örnek hakediş birim fiyatı

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">

                {/* Üst Banner */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-extrabold text-gray-900">Çalışan Detay & Yönetim</h2>
                        <p className="text-sm text-gray-500 mt-1">Personel kişisel bilgileri, finansal durumu ve görev geçmişi.</p>
                    </div>
                    <button
                        onClick={handleDelete}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-4 py-2.5 rounded-xl text-xs border border-red-200 transition-all cursor-pointer"
                    >
                        🗑️ Çalışanı Sistemden Sil
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Kişisel Bilgileri Düzenleme Formu */}
                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                        <h3 className="font-bold text-gray-800 text-base border-b border-gray-100 pb-3">Kişisel Bilgiler</h3>
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-1">Ad Soyad</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-sky-500 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-1">E-posta</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-sky-500 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 mb-1">Telefon</label>
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={e => setPhone(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-sky-500 transition-colors"
                                />
                            </div>
                            <button type="submit" className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 rounded-xl text-xs transition-all cursor-pointer shadow-md">
                                Bilgileri Güncelle
                            </button>
                        </form>
                    </div>

                    {/* Finans ve Görev Özeti */}
                    <div className="lg:col-span-2 space-y-6">

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Toplam Hakediş</span>
                                <p className="text-3xl font-extrabold text-emerald-600 mt-2">{totalEarnings} TL</p>
                            </div>
                            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tamamlanan Görev</span>
                                <p className="text-3xl font-extrabold text-slate-800 mt-2">{completedTasks.length}</p>
                            </div>
                        </div>

                        {/* Görev Geçmişi Listesi */}
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                            {isTasksLoading ? (
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                                    <p className="text-xs text-gray-500 animate-pulse">Görev geçmişi yükleniyor...</p>
                                </div>
                            ) : tasks.length === 0 ? (
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                                    <p className="text-xs text-gray-500">Bu çalışana ait henüz atanmış bir görev bulunmuyor.</p>
                                </div>
                            ) : (
                                tasks.map(t => (
                                    <div key={t.id} className="bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden transition-all">
                                        {/* Ana Satır (Tıklanabilir) */}
                                        <div
                                            onClick={() => setExpandedTaskId(expandedTaskId === t.id ? null : t.id)}
                                            className="p-4 hover:bg-gray-100/70 cursor-pointer flex justify-between items-center text-xs"
                                        >
                                            <div className="flex flex-col gap-1">
                                                <span className="font-semibold text-gray-800 text-sm">{t.description || 'Saha Görevi'}</span>
                                                <span className="text-gray-500">{new Date(t.date || t.createdAt).toLocaleDateString('tr-TR')}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className={`font-bold px-3 py-1 rounded-full ${t.status === 'COMPLETED' || t.status === 'TAMAMLANDI'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : t.status === 'PENDING' || t.status === 'BEKLİYOR'
                                                        ? 'bg-amber-100 text-amber-700'
                                                        : 'bg-sky-100 text-sky-700'
                                                    }`}>
                                                    {t.status}
                                                </span>
                                                {/* Açılır/Kapanır Ok İşareti */}
                                                <span className="text-gray-400 text-lg">
                                                    {expandedTaskId === t.id ? '▴' : '▾'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Açılan Detay Alanı (Sadece tıklanan görev için görünür) */}
                                        {expandedTaskId === t.id && (
                                            <div className="p-4 bg-white border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs animate-fadeIn">
                                                <div>
                                                    <span className="block text-gray-400 font-semibold mb-1">Hasta Bilgisi</span>
                                                    <span className="text-gray-800 font-medium">{t.patient?.name || 'Belirtilmemiş'}</span>
                                                </div>
                                                <div>
                                                    <span className="block text-gray-400 font-semibold mb-1">Görev Adresi</span>
                                                    <span className="text-gray-800">{t.patient?.address || 'Adres bilgisi bulunmuyor'}</span>
                                                </div>
                                                <div className="md:col-span-2">
                                                    <span className="block text-gray-400 font-semibold mb-1">Saha Notu / Açıklama</span>
                                                    <span className="text-gray-800 bg-gray-50 p-3 rounded-xl block border border-gray-100 min-h-[3rem]">
                                                        {t.notes || t.description || 'Bu görev için ek bir açıklama girilmemiş.'}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
};