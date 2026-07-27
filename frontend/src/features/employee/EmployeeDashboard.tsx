import React, { useState, useEffect } from 'react';
import { EmployeeSidebar } from './EmployeeSidebar';
import { useGetMyTasks, useUpdateTaskStatus } from '../../hooks/useTasks';
import { useUpdateEmployee, useGetEmployee } from '../../hooks/useEmployees';
import { useLocationTracker } from '../../hooks/useLocationTracker';

export const EmployeeDashboard: React.FC = () => {
    const { data: myTasks = [], isLoading: isTasksLoading } = useGetMyTasks();
    const { mutate: updateStatus, isPending: isUpdating } = useUpdateTaskStatus();
    const { mutateAsync: updateEmployee } = useUpdateEmployee();

    // Sadece başlangıçta LocalStorage'dan ID almak için kullanıyoruz
    const [localUser, setLocalUser] = useState<any>(null);

    // YENİ: Görev sekmeleri için state (Aktif / Tamamlanan)
    const [taskTab, setTaskTab] = useState<'ACTIVE' | 'COMPLETED'>('ACTIVE');

    useEffect(() => {
        const storedUser = localStorage.getItem('medisaha_user');
        if (storedUser) {
            try {
                setLocalUser(JSON.parse(storedUser));
            } catch (e) {
                console.error("Kullanıcı verisi parse edilemedi", e);
            }
        }
    }, []);

    // CANLI VERİ BAĞLANTISI: Arka planda veritabanından kullanıcının güncel durumunu çeker
    const { data: liveUser, isLoading: isUserLoading } = useGetEmployee(localUser?.id);

    // Ekranda her zaman canlı veriyi (varsa) veya geçici olarak local veriyi kullan
    const activeUser = liveUser || localUser;
    // BUNU EKLE: Kullanıcı mesaideyse arka planda konumunu 3 dakikada bir günceller
    useLocationTracker(activeUser?.id, activeUser?.isOnShift, updateEmployee);

    const handleShiftToggle = async () => {
        if (!activeUser || !activeUser.id) {
            alert("Kullanıcı ID bulunamadı. Lütfen giriş (login) yaparken bilgilerin LocalStorage'a doğru kaydedildiğinden emin olun.");
            return;
        }

        const isStartingShift = !activeUser.isOnShift;

        if (isStartingShift) {
            // 🚀 MESAİYE BAŞLARKEN KONUM AL
            if (!navigator.geolocation) {
                alert("Tarayıcınız veya cihazınız konum özelliğini desteklemiyor.");
                return;
            }

            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    try {
                        await updateEmployee({
                            id: activeUser.id,
                            data: {
                                isOnShift: true,
                                lastLatitude: position.coords.latitude,
                                lastLongitude: position.coords.longitude,
                                lastLocationAt: new Date().toISOString()
                            }
                        });

                        const updatedUser = {
                            ...activeUser,
                            isOnShift: true,
                            lastLatitude: position.coords.latitude,
                            lastLongitude: position.coords.longitude
                        };
                        localStorage.setItem('medisaha_user', JSON.stringify(updatedUser));
                        setLocalUser(updatedUser);

                    } catch (error: any) {
                        const errorMessage = error.response?.data?.message || "Mesai durumu güncellenirken bir sorun oluştu.";
                        alert(`İşlem Reddedildi:\n\n${errorMessage}`);
                    }
                },
                (_error) => {
                    alert("Haritada görünebilmeniz için tarayıcıdan konum erişimine İZİN VERMELİSİNİZ!");
                },
                { enableHighAccuracy: true } // GPS'ten en net konumu almaya zorlar
            );
        } else {
            // 🛑 MESAİYİ BİTİRİRKEN (Konum almaya gerek yok)
            try {
                await updateEmployee({
                    id: activeUser.id,
                    data: { isOnShift: false }
                });

                const updatedUser = { ...activeUser, isOnShift: false };
                localStorage.setItem('medisaha_user', JSON.stringify(updatedUser));
                setLocalUser(updatedUser);

            } catch (error: any) {
                const errorMessage = error.response?.data?.message || "Mesai durumu güncellenirken bir sorun oluştu.";
                alert(`İşlem Reddedildi:\n\n${errorMessage}`);
            }
        }
    };

    const statusOptions = [
        { value: 'PENDING', label: 'Bekliyor' },
        { value: 'IN_PROGRESS', label: 'İşlemde' },
        { value: 'COMPLETED', label: 'Tamamlandı' },
    ];

    // YENİ: Görevleri durumlarına göre filtreliyoruz
    const activeTasks = myTasks.filter((task: any) => task.status !== 'COMPLETED');
    const completedTasks = myTasks.filter((task: any) => task.status === 'COMPLETED');
    const displayedTasks = taskTab === 'ACTIVE' ? activeTasks : completedTasks;

    return (
        <div className="flex min-h-screen bg-gray-50">
            <EmployeeSidebar />

            <main className="flex-1 p-8">

                {/* 🚀 YENİ: HOŞGELDİNİZ MESAJI */}
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900">
                        Hoşgeldiniz, {activeUser?.name?.split(' ')[0] || 'Değerli Çalışanımız'} 👋
                    </h1>
                    <p className="text-gray-500 mt-1">Saha operasyonlarınızı ve görevlerinizi buradan yönetebilirsiniz.</p>
                </div>

                {/* MESAİ KONTROL PANELİ */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between mb-10">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">Mesai Durumu</h3>
                        <p className="text-sm text-gray-500 mt-1">
                            {!activeUser || isUserLoading
                                ? 'Güncel durumunuz kontrol ediliyor...'
                                : activeUser.isOnShift
                                    ? 'Şu anda sahada aktif olarak görevdesiniz. Sisteme anlık konum bildiriyorsunuz.'
                                    : 'Şu anda paydostasınız. Kurum sizi sahada inaktif olarak görüyor.'}
                        </p>
                    </div>

                    <button
                        onClick={handleShiftToggle}
                        disabled={!activeUser || isUserLoading}
                        className={`px-6 py-3 rounded-xl font-bold text-white shadow-md transition-all flex items-center gap-3 ${!activeUser || isUserLoading
                            ? 'bg-gray-300 cursor-not-allowed'
                            : activeUser.isOnShift
                                ? 'bg-red-500 hover:bg-red-600 ring-4 ring-red-500/20 cursor-pointer'
                                : 'bg-emerald-500 hover:bg-emerald-600 ring-4 ring-emerald-500/20 cursor-pointer'
                            }`}
                    >
                        <span className={`h-2.5 w-2.5 rounded-full bg-white ${activeUser?.isOnShift ? 'animate-pulse' : ''}`}></span>
                        {activeUser?.isOnShift ? 'Mesaiyi Bitir' : 'Mesaiye Başla'}
                    </button>
                </div>

                {/* YENİ: SEKME (TAB) YAPISI */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">Görevlerim</h2>

                    <div className="flex bg-gray-200/50 p-1 rounded-lg">
                        <button
                            onClick={() => setTaskTab('ACTIVE')}
                            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all cursor-pointer ${taskTab === 'ACTIVE' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Aktif Görevler ({activeTasks.length})
                        </button>
                        <button
                            onClick={() => setTaskTab('COMPLETED')}
                            className={`px-4 py-2 rounded-md text-sm font-semibold transition-all cursor-pointer ${taskTab === 'COMPLETED' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Geçmiş Görevler ({completedTasks.length})
                        </button>
                    </div>
                </div>

                {isTasksLoading ? (
                    <p className="text-gray-500 font-medium">Görevleriniz yükleniyor...</p>
                ) : displayedTasks.length === 0 ? (
                    <div className="p-8 text-center bg-white rounded-xl border border-gray-100 shadow-sm">
                        <p className="text-gray-500">
                            {taskTab === 'ACTIVE'
                                ? 'Şu an için size atanmış aktif bir görev bulunmuyor. Harika!'
                                : 'Henüz tamamlanmış bir göreviniz bulunmuyor.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {displayedTasks.map((task: any) => (
                            <div key={task.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-shadow">
                                <div>
                                    <div className="flex justify-between items-start mb-3">
                                        <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md">
                                            {new Date(task.date).toLocaleDateString('tr-TR')} - {task.time}
                                        </span>
                                        <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                            task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {statusOptions.find(opt => opt.value === task.status)?.label || task.status}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-gray-800 text-lg mb-1">{task.patient?.name || 'Bilinmeyen Hasta'}</h3>

                                    {/* 🚀 AŞAMA 2: HASTA İLETİŞİM VE ADRES BİLGİSİ */}
                                    <div className="text-xs text-gray-500 mb-3 space-y-1">
                                        <p>📞 {task.patient?.phone || 'Telefon yok'}</p>
                                        <p className="line-clamp-2">📍 {task.patient?.address || 'Adres girilmemiş.'}</p>
                                    </div>

                                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 mb-4">
                                        {task.description || 'Açıklama girilmemiş.'}
                                    </p>
                                </div>

                                <div className="mt-auto flex flex-col gap-3">
                                    {/* 🚀 AŞAMA 2: AKSİYON BUTONLARI (ARAMA & NAVİGASYON) */}
                                    {taskTab === 'ACTIVE' && (
                                        <div className="grid grid-cols-2 gap-2">
                                            <a
                                                href={`tel:${task.patient?.phone}`}
                                                className="flex items-center justify-center gap-1 bg-sky-50 text-sky-700 hover:bg-sky-100 py-2 rounded-lg text-sm font-semibold transition-colors"
                                            >
                                                <span className="text-lg">📱</span> Ara
                                            </a>
                                            <a
                                                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.patient?.address || '')}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 py-2 rounded-lg text-sm font-semibold transition-colors"
                                            >
                                                <span className="text-lg">🗺️</span> Yol Tarifi
                                            </a>
                                        </div>
                                    )}

                                    {/* DURUM GÜNCELLEME */}
                                    <div className="border-t border-gray-100 pt-3">
                                        <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Görev Durumu</label>
                                        <select
                                            value={task.status}
                                            onChange={(e) => updateStatus({ taskId: task.id, status: e.target.value })}
                                            disabled={isUpdating || task.status === 'COMPLETED'}
                                            className="w-full text-sm font-medium p-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer bg-slate-50 disabled:opacity-60"
                                        >
                                            {statusOptions.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};