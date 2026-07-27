import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InstitutionSidebar } from './InstitutionSidebar';
import { getPatientById, updatePatient, deletePatient } from '../../api/patients';

export const PatientDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [patient, setPatient] = useState<any>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Form düzenleme state'leri
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [formData, setFormData] = useState({
        name: '', identityNo: '', phone: '', address: '', description: ''
    });

    useEffect(() => {
        const fetchPatientDetails = async () => {
            if (!id) return;
            try {
                setIsLoading(true);
                const data = await getPatientById(id);
                setPatient(data);
                setFormData({
                    name: data.name || '',
                    identityNo: data.identityNo || '',
                    phone: data.phone || '',
                    address: data.address || '',
                    description: data.description || ''
                });
                setError(null);
            } catch (err: any) {
                console.error("Hasta detayları çekilirken hata:", err);
                setError(err.response?.data?.message || 'Hasta bilgileri yüklenemedi.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchPatientDetails();
    }, [id]);

    const handleToggleActive = async () => {
        if (!patient || !id) return;
        try {
            const updated = await updatePatient(id, { isActive: !patient.isActive });
            setPatient(updated);
        } catch (err) {
            alert('Hasta durumu güncellenirken bir hata oluştu.');
        }
    };

    // Bilgileri Kaydet
    const handleSavePatient = async () => {
        if (!id) return;
        try {
            const updated = await updatePatient(id, formData);
            setPatient(updated);
            setIsEditing(false);
            alert('Hasta bilgileri başarıyla güncellendi.');
        } catch (err) {
            alert('Güncelleme yapılırken hata oluştu.');
        }
    };

    // Hastayı Sil
    const handleDeletePatient = async () => {
        if (!id) return;
        if (!window.confirm("Bu hastayı veritabanından kalıcı olarak silmek istediğinize emin misiniz?")) return;
        try {
            await deletePatient(id);
            alert('Hasta sistemden tamamen silindi.');
            navigate('/institution-panel/patients');
        } catch (err) {
            alert('Hasta silinirken bir hata oluştu.');
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">

                {/* Üst Kısım: Geri, Başlık ve Silme Butonu */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/institution-panel/patients')} className="p-2 text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" title="Listeye Dön">
                            ← Geri
                        </button>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Hasta Detayları</h2>
                            <p className="text-sm text-gray-500">Hastaya ait tüm bilgileri buradan görüntüleyebilir ve düzenleyebilirsiniz.</p>
                        </div>
                    </div>
                    {!isLoading && !error && patient && (
                        <button onClick={handleDeletePatient} className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-4 py-2 rounded-xl text-xs border border-red-200 transition-all cursor-pointer">
                            🗑️ Hastayı Sil
                        </button>
                    )}
                </div>

                {isLoading && (
                    <div className="flex justify-center items-center h-40 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <span className="text-gray-500 font-medium">Veriler yükleniyor...</span>
                    </div>
                )}

                {error && !isLoading && (
                    <div className="p-4 mb-4 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">{error}</div>
                )}

                {!isLoading && !error && patient && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                        {/* Başlık Kartı ve Düzenle Butonları */}
                        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{patient.name}</h3>
                                <p className="text-sm text-gray-500 mt-1">Sisteme Kayıt: {new Date(patient.createdAt).toLocaleDateString('tr-TR')}</p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => isEditing ? handleSavePatient() : setIsEditing(true)}
                                    className="px-4 py-1.5 text-sm font-semibold rounded-full bg-sky-600 text-white hover:bg-sky-700 cursor-pointer shadow-sm transition-colors"
                                >
                                    {isEditing ? '💾 Kaydet' : '✏️ Düzenle'}
                                </button>
                                <button
                                    onClick={handleToggleActive}
                                    className={`px-4 py-1.5 text-sm font-semibold rounded-full cursor-pointer transition-colors shadow-sm ${patient.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                                >
                                    {patient.isActive ? 'Aktif (Pasife Al)' : 'Pasif (Aktife Al)'}
                                </button>
                            </div>
                        </div>

                        {/* Bilgi / Form Izgarası (Grid) */}
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Ad Soyad (Sadece düzenleme modunda input görünür) */}
                            {isEditing && (
                                <div className="space-y-1 md:col-span-2">
                                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Ad Soyad</label>
                                    <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-white p-3 rounded-lg border border-sky-400 focus:outline-none font-medium text-gray-900" />
                                </div>
                            )}

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">T.C. Kimlik No</label>
                                {isEditing ? (
                                    <input type="text" value={formData.identityNo} onChange={e => setFormData({ ...formData, identityNo: e.target.value })} className="w-full bg-white p-3 rounded-lg border border-sky-400 focus:outline-none text-gray-900" />
                                ) : (
                                    <p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{patient.identityNo}</p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Telefon Numarası</label>
                                {isEditing ? (
                                    <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-white p-3 rounded-lg border border-sky-400 focus:outline-none text-gray-900" />
                                ) : (
                                    <p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{patient.phone}</p>
                                )}
                            </div>

                            <div className="space-y-1 md:col-span-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Açık Adres</label>
                                {isEditing ? (
                                    <textarea value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full bg-white p-3 rounded-lg border border-sky-400 focus:outline-none text-gray-800 min-h-[4rem]" />
                                ) : (
                                    <p className="text-base text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 min-h-[3rem]">{patient.address}</p>
                                )}
                            </div>

                            <div className="space-y-1 md:col-span-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Özel Açıklama / Notlar</label>
                                {isEditing ? (
                                    <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-white p-3 rounded-lg border border-sky-400 focus:outline-none text-gray-800 min-h-[4rem]" />
                                ) : (
                                    <p className="text-base text-gray-800 bg-yellow-50 p-3 rounded-lg border border-yellow-100 min-h-[4rem]">
                                        {patient.description ? patient.description : <span className="text-gray-400 italic">Bu hasta için herhangi bir not eklenmemiş.</span>}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};