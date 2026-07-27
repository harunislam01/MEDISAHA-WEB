import React, { useState, useEffect } from 'react';
import { EmployeeSidebar } from './EmployeeSidebar';

export const EmployeeProfile: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [identityNo, setIdentityNo] = useState('');
    const [title, setTitle] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    // Sayfa açıldığında veritabanından güncel bilgileri çek
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const storedUser = localStorage.getItem('medisaha_user');
                if (!storedUser) return;
                const parsedUser = JSON.parse(storedUser);

                const token = localStorage.getItem('medisaha_token');
                const response = await fetch(`http://localhost:3000/employees/${parsedUser.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    setName(data.name || '');
                    setEmail(data.email || '');
                    setPhone(data.phone || '');
                    setIdentityNo(data.identityNo || '');
                    setTitle(data.title || '');
                }
            } catch (err) {
                console.error("Profil bilgileri alınamadı:", err);
            } finally {
                setFetching(false);
            }
        };

        fetchProfile();
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const storedUser = localStorage.getItem('medisaha_user');
            if (!storedUser) return;
            const parsedUser = JSON.parse(storedUser);

            const token = localStorage.getItem('medisaha_token');
            const response = await fetch(`http://localhost:3000/employees/${parsedUser.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    name,
                    phone,
                    identityNo,
                    title,
                    ...(password ? { password } : {})
                })
            });

            if (!response.ok) throw new Error('Güncelleme başarısız oldu.');

            const updated = await response.json();
            // LocalStorage'daki bilgileri de güncelleyelim
            const newUserData = { ...parsedUser, ...updated };
            localStorage.setItem('medisaha_user', JSON.stringify(newUserData));

            setPassword('');
            alert('Profiliniz veritabanında başarıyla güncellendi!');
        } catch (err) {
            alert('Güncelleme sırasında bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <EmployeeSidebar />
                <main className="flex-1 p-8 flex items-center justify-center">
                    <p className="text-gray-500 font-medium animate-pulse">Profil yükleniyor...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <EmployeeSidebar />
            <main className="flex-1 p-8 max-w-4xl">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Profil Bilgilerim</h2>
                    <p className="text-sm text-gray-500 mt-1">Kişisel bilgilerinizi buradan düzenleyebilir ve veritabanında güncelleyebilirsiniz.</p>
                </div>

                <form onSubmit={handleUpdate} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">E-Posta (Sistem Kimliği)</label>
                        <input
                            type="email"
                            disabled
                            value={email}
                            className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Ad Soyad</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Telefon Numarası</label>
                            <input
                                type="text"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">T.C. Kimlik Numarası</label>
                            <input
                                type="text"
                                value={identityNo}
                                onChange={(e) => setIdentityNo(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Unvan</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Yeni Şifre (İsteğe bağlı)</label>
                        <input
                            type="password"
                            placeholder="Değiştirmek istemiyorsanız boş bırakın"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-xl shadow-md transition-all text-sm"
                    >
                        {loading ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                    </button>
                </form>
            </main>
        </div>
    );
};