import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { InstitutionSidebar } from './InstitutionSidebar';
import axiosInstance from '../../api/axios'; // Kendi axios yoluna göre gerekirse düzelt

export const PatientDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // Veri, yüklenme ve hata durumlarını yöneteceğimiz state'ler
    const [patient, setPatient] = useState<any>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    // Sayfa açıldığında veya ID değiştiğinde backend'den veriyi çeken yapı
    useEffect(() => {
        const fetchPatientDetails = async () => {
            try {
                setIsLoading(true);
                // Backend'deki GET /patients/:id uç noktasına istek atıyoruz
                const response = await axiosInstance.get(`/patients/${id}`);
                setPatient(response.data);
                setError(null);
            } catch (err: any) {
                console.error("Hasta detayları çekilirken hata:", err);
                setError(err.response?.data?.message || 'Hasta bilgileri yüklenemedi. Bu hastayı görüntüleme yetkiniz olmayabilir.');
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchPatientDetails();
        }
    }, [id]);

    // Hastanın aktif/pasif durumunu değiştiren fonksiyon
    const handleToggleActive = async () => {
        if (!patient) return;

        try {
            // Backend'deki PATCH metoduna yeni durumu gönderiyoruz
            await axiosInstance.patch(`/patients/${id}`, { isActive: !patient.isActive });

            // Backend'den başarılı cevap gelirse, sayfayı yenilemeden sadece mevcut state'i (görünümü) güncelliyoruz
            setPatient({ ...patient, isActive: !patient.isActive });
        } catch (err) {
            console.error("Durum güncellenirken hata:", err);
            alert('Hasta durumu güncellenirken bir hata oluştu.');
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">

                {/* Üst Kısım: Geri Butonu ve Başlık */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/institution-panel/patients')}
                        className="p-2 text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                        title="Listeye Dön"
                    >
                        ← Geri
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Hasta Detayları</h2>
                        <p className="text-sm text-gray-500">Hastaya ait tüm bilgileri buradan görüntüleyebilirsiniz.</p>
                    </div>
                </div>

                {/* Yüklenme ve Hata Durumları */}
                {isLoading && (
                    <div className="flex justify-center items-center h-40 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <span className="text-gray-500 font-medium">Veriler yükleniyor...</span>
                    </div>
                )}

                {error && !isLoading && (
                    <div className="p-4 mb-4 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                        {error}
                    </div>
                )}

                {/* Hasta Verileri Ekranda */}
                {!isLoading && !error && patient && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

                        {/* Başlık Kartı */}
                        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{patient.name}</h3>
                                <p className="text-sm text-gray-500 mt-1">Sisteme Kayıt: {new Date(patient.createdAt).toLocaleDateString('tr-TR')}</p>
                            </div>
                            {/* Eski span yerine yeni tıklanabilir butonumuz */}
                            <button
                                onClick={handleToggleActive}
                                className={`px-4 py-1.5 text-sm font-semibold rounded-full cursor-pointer transition-colors shadow-sm hover:shadow-md ${patient.isActive
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                    : 'bg-red-100 text-red-700 hover:bg-red-200'
                                    }`}
                                title={patient.isActive ? "Pasife almak için tıkla" : "Aktife almak için tıkla"}
                            >
                                {patient.isActive ? 'Aktif (Pasife Al)' : 'Pasif (Aktife Al)'}
                            </button>
                        </div>

                        {/* Bilgi Izgarası (Grid) */}
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">T.C. Kimlik No</label>
                                <p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{patient.identityNo}</p>
                            </div>

                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Telefon Numarası</label>
                                <p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{patient.phone}</p>
                            </div>

                            <div className="space-y-1 md:col-span-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Açık Adres</label>
                                <p className="text-base text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 min-h-[3rem]">
                                    {patient.address}
                                </p>
                            </div>

                            <div className="space-y-1 md:col-span-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Özel Açıklama / Notlar</label>
                                <p className="text-base text-gray-800 bg-yellow-50 p-3 rounded-lg border border-yellow-100 min-h-[4rem]">
                                    {patient.description ? patient.description : <span className="text-gray-400 italic">Bu hasta için herhangi bir not eklenmemiş.</span>}
                                </p>
                            </div>

                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};