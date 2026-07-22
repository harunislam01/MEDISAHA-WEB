import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { InstitutionSidebar } from './InstitutionSidebar';
import axiosInstance from '../../api/axios'; // Senin mevcut axios yapın

export const PatientsPage: React.FC = () => {
    const navigate = useNavigate();
    const [patients, setPatients] = useState<any[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Backend Patient modeline uygun state'ler
    const [name, setName] = useState('');
    const [identityNo, setIdentityNo] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [description, setDescription] = useState('');

    const loadPatients = (search = '') => {
        // Endpoint'i güncelledik ve arama parametresini ekledik
        axiosInstance.get('/patients', { params: { search } })
            .then((res) => setPatients(res.data))
            .catch(() => alert('Hastalar yüklenirken bir hata oluştu.'));
    };

    // Arama kutusuna yazıldıkça listeyi yenile (Debounce ile backend'i yormadan)
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            loadPatients(searchTerm);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleCreatePatient = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Backend'in beklediği doğru verileri gönderiyoruz
            await axiosInstance.post('/patients', {
                name,
                identityNo,
                phone,
                address,
                description
            });

            setIsModalOpen(false);
            // Formu temizle
            setName(''); setIdentityNo(''); setPhone(''); setAddress(''); setDescription('');
            loadPatients(searchTerm);
            alert('Hasta başarıyla kaydedildi!');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Hasta kaydı oluşturulurken hata oluştu.');
        }
    };

    const handleToggleActive = async (id: string, currentStatus: boolean) => {
        try {
            // Backend'deki PATCH /patients/:id uç noktasına isActive durumunu gönderiyoruz
            await axiosInstance.patch(`/patients/${id}`, { isActive: !currentStatus });
            loadPatients(searchTerm);
        } catch (err) {
            alert('İşlem başarısız.');
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Hasta Yönetimi</h2>
                        <p className="text-sm text-gray-500">Kurumunuza bağlı hastaları listeleyin ve yeni hasta kaydı oluşturun.</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 shadow-md cursor-pointer"
                    >
                        + Yeni Hasta Ekle
                    </button>
                </div>

                {/* Arama Çubuğu (Yeni Eklendi) */}
                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                    <input
                        type="text"
                        placeholder="İsim veya T.C. Kimlik No ile ara..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full max-w-md px-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    />
                </div>

                {/* Tablo */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <th className="p-4">T.C. Kimlik No</th>
                                <th className="p-4">Hasta Adı</th>
                                <th className="p-4">Telefon</th>
                                <th className="p-4">Kayıt Tarihi</th>
                                <th className="p-4">Durum</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                            {patients.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-400">
                                        Henüz kurumunuza kayıtlı bir hasta bulunmuyor.
                                    </td>
                                </tr>
                            ) : (
                                patients.map((pat) => (
                                    <tr
                                        key={pat.id}
                                        onClick={() => navigate(`/institution-panel/patients/${pat.id}`)} // Satıra tıklandığında detay sayfasına git
                                        className="hover:bg-gray-50/50 transition-colors cursor-pointer" // cursor-pointer ekledik ki imleç el şeklini alsın
                                    >
                                        <td className="p-4 font-medium text-gray-900">{pat.identityNo}</td>
                                        <td className="p-4">{pat.name}</td>
                                        <td className="p-4 text-gray-500">{pat.phone}</td>
                                        <td className="p-4">{new Date(pat.createdAt).toLocaleDateString('tr-TR')}</td>
                                        <td className="p-4">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation(); // ÖNEMLİ: Tıklamanın satıra geçmesini engeller, sadece butonu çalıştırır
                                                    handleToggleActive(pat.id, pat.isActive);
                                                }}
                                                className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${pat.isActive ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-700 hover:bg-red-100'
                                                    }`}
                                            >
                                                {pat.isActive ? 'Aktif' : 'Pasif'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold mb-4">Yeni Hasta Ekle</h3>
                        <form onSubmit={handleCreatePatient} className="space-y-4">
                            <input
                                type="text"
                                placeholder="T.C. Kimlik No"
                                value={identityNo}
                                onChange={(e) => setIdentityNo(e.target.value)}
                                maxLength={11}
                                className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Hasta Adı Soyadı"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                required
                            />
                            <input
                                type="tel"
                                placeholder="Telefon Numarası"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                required
                            />
                            <textarea
                                placeholder="Adres"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none"
                                rows={2}
                                required
                            />
                            <textarea
                                placeholder="Açıklama (Opsiyonel)"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none"
                                rows={2}
                            />
                            <div className="flex justify-end gap-3 mt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer">İptal</button>
                                <button type="submit" className="px-4 py-2 text-sm text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer">Kaydet</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};