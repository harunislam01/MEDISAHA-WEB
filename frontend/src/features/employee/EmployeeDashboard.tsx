/**
 * @file EmployeeDashboard.tsx
 * @description Main dashboard view for field employees to control shift status, view assigned tasks, and access skeleton loading.
 */

import React, { useState } from 'react';
import { Sidebar } from '../Sidebar';
import { useGetMyTasks, useUpdateTaskStatus } from '../../hooks/useTasks';
import { useUpdateEmployee, useGetEmployee } from '../../hooks/useEmployees';
import { useLocationTracker } from '../../hooks/useLocationTracker';
import { TASK_STATUS_OPTIONS, SERVICE_EQUIPMENT, SERVICE_TYPE_SHORT_LABELS } from '../../constants/app.constants';
import { CardSkeleton } from '../../components/Skeleton';
import { LocationConsentModal } from '../../components/LocationConsentModal';
import { EmptyState } from '../../components/EmptyState';
import toast from 'react-hot-toast';

interface StoredEmployeeUser {
    id: string;
    name?: string;
    email?: string;
    isOnShift?: boolean;
    lastLatitude?: number;
    lastLongitude?: number;
}

interface AssignedTaskItem {
    id: string;
    date: string;
    time: string;
    status: string;
    description?: string;
    serviceType?: string;
    patient?: {
        name?: string;
        phone?: string;
        address?: string;
        riskLevel?: 'SAFE' | 'CAUTION' | 'HIGH_RISK';
        riskNote?: string | null;
    };
}

const getStoredUser = (): StoredEmployeeUser | null => {
    if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('medisaha_user');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch {
                // Fallback gracefully on corrupt localStorage data
            }
        }
    }
    return null;
};

export const EmployeeDashboard: React.FC = () => {
    const [localUser, setLocalUser] = useState<StoredEmployeeUser | null>(getStoredUser);
    const [taskTab, setTaskTab] = useState<'ACTIVE' | 'COMPLETED'>('ACTIVE');

    const { data: myTasks = [], isLoading: isTasksLoading } = useGetMyTasks();
    const { mutate: updateStatus, isPending: isUpdating } = useUpdateTaskStatus();
    const { mutateAsync: updateEmployee } = useUpdateEmployee();

    const { data: liveUser, isLoading: isUserLoading } = useGetEmployee(localUser?.id);
    const activeUser = (liveUser as StoredEmployeeUser) || localUser;

    // KVKK: konum paylaşımı çalışanın açık onayına bağlıdır. Onay, ortak cihazlarda karışmasın diye
    // kullanıcıya özel bir anahtarla saklanır.
    const consentStorageKey = localUser?.id ? `medisaha_location_consent_${localUser.id}` : null;
    const [showConsentModal, setShowConsentModal] = useState(false);
    const [locationConsented, setLocationConsented] = useState<boolean>(() => {
        if (!consentStorageKey) return false;
        try {
            return localStorage.getItem(consentStorageKey) === 'true';
        } catch {
            return false;
        }
    });

    // Onay verilmeden (örn. başka cihazda başlatılmış bir mesaide) konum gönderilmez.
    useLocationTracker(activeUser?.id, activeUser?.isOnShift && locationConsented, updateEmployee);

    const beginShift = () => {
        if (!navigator.geolocation) {
            toast.error('Tarayıcınız veya cihazınız konum özelliğini desteklemiyor.');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const coords = {
                        lastLatitude: position.coords.latitude,
                        lastLongitude: position.coords.longitude,
                        lastLocationAt: new Date().toISOString(),
                    };

                    await updateEmployee({
                        id: activeUser!.id,
                        data: { isOnShift: true, ...coords },
                    });

                    const updatedUser = { ...activeUser!, isOnShift: true, ...coords };
                    localStorage.setItem('medisaha_user', JSON.stringify(updatedUser));
                    setLocalUser(updatedUser);
                    toast.success('Mesai başarıyla başlatıldı.');
                } catch (error: any) {
                    const msg = error.response?.data?.message || 'Mesai başlatılamadı.';
                    toast.error(`İşlem Reddedildi:\n\n${msg}`);
                }
            },
            () => toast.error('Haritada görünebilmeniz için konum erişimine izin vermelisiniz!'),
            { enableHighAccuracy: true },
        );
    };

    const endShift = async () => {
        try {
            await updateEmployee({
                id: activeUser!.id,
                data: { isOnShift: false },
            });

            const updatedUser = { ...activeUser!, isOnShift: false };
            localStorage.setItem('medisaha_user', JSON.stringify(updatedUser));
            setLocalUser(updatedUser);
            toast.success('Mesai başarıyla tamamlandı.');
        } catch (error: any) {
            const msg = error.response?.data?.message || 'Mesai sonlandırılamadı.';
            toast.error(`İşlem Reddedildi:\n\n${msg}`);
        }
    };

    // Onay yoksa önce onay penceresi gösterilir; onay varsa mesai doğrudan başlar.
    const startShift = () => {
        if (!locationConsented) {
            setShowConsentModal(true);
            return;
        }
        beginShift();
    };

    const handleConsentAccept = () => {
        if (consentStorageKey) {
            try {
                localStorage.setItem(consentStorageKey, 'true');
            } catch {
                // Depolama kapalıysa onay sadece bu oturum için geçerli olur
            }
        }
        setLocationConsented(true);
        setShowConsentModal(false);
        // startShift() değil beginShift(): state güncellemesi henüz yansımadığı için startShift
        // eski (false) değeri görüp pencereyi tekrar açardı.
        if (!activeUser?.isOnShift) {
            beginShift();
        }
    };

    const handleConsentDecline = () => {
        setShowConsentModal(false);
        toast.error('Konum paylaşımı onayı olmadan mesaiye başlayamazsınız.');
    };

    const handleShiftToggle = () => {
        if (!activeUser || !activeUser.id) {
            toast.error('Kullanıcı bilgisi bulunamadı. Lütfen tekrar giriş yapın.');
            return;
        }
        if (activeUser.isOnShift) {
            endShift();
        } else {
            startShift();
        }
    };

    const typedTasks = myTasks as AssignedTaskItem[];
    const activeTasks = typedTasks.filter((task) => task.status !== 'COMPLETED');
    const completedTasks = typedTasks.filter((task) => task.status === 'COMPLETED');
    const displayedTasks = taskTab === 'ACTIVE' ? activeTasks : completedTasks;

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />

            <main className="flex-1 p-6 md:p-8 space-y-8 max-w-7xl">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        Hoş geldiniz, {activeUser?.name?.split(' ')[0] || 'Değerli Çalışanımız'} 👋
                    </h1>
                    <p className="text-slate-500 mt-1">Saha operasyonlarınızı ve görevlerinizi buradan yönetebilirsiniz.</p>
                </div>

                {/* Shift Control Banner */}
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xs border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all duration-200 hover:shadow-sm">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-lg">🕒</span>
                            <h3 className="text-xl font-bold text-slate-900">Mesai Durumu</h3>
                        </div>
                        <p className="text-sm text-slate-500 mt-1.5 max-w-xl">
                            {!activeUser || isUserLoading
                                ? 'Güncel durumunuz kontrol ediliyor...'
                                : activeUser.isOnShift
                                    ? (locationConsented
                                    ? 'Şu anda sahada aktif olarak görevdesiniz. Sisteme anlık konum bildiriyorsunuz.'
                                    : 'Şu anda sahada görevdesiniz ancak konum paylaşım onayı vermediğiniz için konumunuz iletilmiyor.')
                                    : 'Şu anda paydostasınız. Kurum sizi sahada inaktif olarak görüyor.'}
                        </p>
                        {activeUser?.isOnShift && !locationConsented && (
                            <button
                                type="button"
                                onClick={() => setShowConsentModal(true)}
                                className="mt-3 text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 px-3 py-2 rounded-xl cursor-pointer"
                            >
                                📍 Konum Paylaşımına Onay Ver
                            </button>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleShiftToggle}
                        disabled={!activeUser || isUserLoading}
                        aria-label={activeUser?.isOnShift ? 'Mesaiyi bitir' : 'Mesaiye başla'}
                        className={`px-6 py-3.5 rounded-2xl font-bold text-white shadow-md transition-all duration-150 flex items-center gap-3 active:scale-95 cursor-pointer shrink-0 ${
                            !activeUser || isUserLoading
                                ? 'bg-slate-300 cursor-not-allowed'
                                : activeUser.isOnShift
                                    ? 'bg-red-500 hover:bg-red-600 ring-4 ring-red-500/20 shadow-red-500/25'
                                    : 'bg-emerald-500 hover:bg-emerald-600 ring-4 ring-emerald-500/20 shadow-emerald-500/25'
                        }`}
                    >
                        <span className={`h-2.5 w-2.5 rounded-full bg-white ${activeUser?.isOnShift ? 'animate-pulse' : ''}`}></span>
                        {activeUser?.isOnShift ? 'Mesaiyi Bitir' : 'Mesaiye Başla'}
                    </button>
                </div>

                {/* Task List Header and Tabs */}
                <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <h2 className="text-2xl font-extrabold text-slate-900">Görevlerim</h2>

                        <div className="flex bg-slate-200/60 p-1 rounded-xl">
                            <button
                                type="button"
                                onClick={() => setTaskTab('ACTIVE')}
                                aria-label={`Aktif Görevler (${activeTasks.length})`}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer ${
                                    taskTab === 'ACTIVE' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Aktif Görevler ({activeTasks.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setTaskTab('COMPLETED')}
                                aria-label={`Geçmiş Görevler (${completedTasks.length})`}
                                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-150 cursor-pointer ${
                                    taskTab === 'COMPLETED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                                }`}
                            >
                                Geçmiş Görevler ({completedTasks.length})
                            </button>
                        </div>
                    </div>

                    {isTasksLoading ? (
                        <CardSkeleton count={3} />
                    ) : displayedTasks.length === 0 ? (
                        <EmptyState
                            title={taskTab === 'ACTIVE' ? 'Aktif Görev Bulunmuyor' : 'Tamamlanan Görev Yok'}
                            description={
                                taskTab === 'ACTIVE'
                                    ? 'Şu an için size atanmış bekleyen bir görev bulunmuyor. Harika!'
                                    : 'Henüz tamamlanmış bir görev kaydınız bulunmuyor.'
                            }
                            icon="calendar"
                        />
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {displayedTasks.map((task) => (
                                <div key={task.id} className="bg-white p-6 rounded-3xl shadow-xs border border-slate-100 flex flex-col justify-between hover:border-slate-200 hover:shadow-md transition-all duration-200">
                                    <div>
                                        <div className="flex justify-between items-start mb-3">
                                            <span className="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                                                {new Date(task.date).toLocaleDateString('tr-TR')} - {task.time}
                                            </span>
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                                task.status === 'COMPLETED'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : task.status === 'IN_PROGRESS'
                                                        ? 'bg-sky-100 text-sky-700'
                                                        : 'bg-amber-100 text-amber-700'
                                            }`}>
                                                {TASK_STATUS_OPTIONS.find((opt) => opt.value === task.status)?.label || task.status}
                                            </span>
                                        </div>
                                        {task.serviceType && (
                                            <span className="inline-block bg-sky-50 text-sky-700 px-2.5 py-1 rounded-full text-xs font-semibold mb-2">
                                                {SERVICE_TYPE_SHORT_LABELS[task.serviceType] || task.serviceType}
                                            </span>
                                        )}
                                        <h3 className="font-bold text-slate-900 text-lg mb-1">{task.patient?.name || 'Bilinmeyen Hasta'}</h3>

                                        {task.patient?.riskLevel === 'HIGH_RISK' && (
                                            <div role="alert" className="flex flex-col gap-1 bg-red-50 border border-red-200 rounded-xl p-3 mb-3">
                                                <span className="text-red-600 font-bold text-sm">⚠️ Yüksek Riskli Hasta</span>
                                                {task.patient?.riskNote && (
                                                    <span className="text-xs text-red-500">{task.patient.riskNote}</span>
                                                )}
                                            </div>
                                        )}
                                        {task.patient?.riskLevel === 'CAUTION' && (
                                            <div className="flex flex-col gap-1 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-3">
                                                <span className="text-amber-700 font-bold text-sm">⚡ Dikkat Gerektiren Hasta</span>
                                                {task.patient?.riskNote && (
                                                    <span className="text-xs text-amber-600">{task.patient.riskNote}</span>
                                                )}
                                            </div>
                                        )}

                                        <div className="text-xs text-slate-500 mb-3 space-y-1">
                                            <p>📞 {task.patient?.phone || 'Telefon yok'}</p>
                                            <p className="line-clamp-2">📍 {task.patient?.address || 'Adres girilmemiş.'}</p>
                                        </div>

                                        <p className="text-sm text-slate-700 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100 mb-4 leading-relaxed">
                                            {task.description || 'Açıklama girilmemiş.'}
                                        </p>

                                        {task.serviceType && SERVICE_EQUIPMENT[task.serviceType] && (
                                            <div className="bg-sky-50 border border-sky-100 rounded-xl p-3 mb-3">
                                                <p className="text-xs font-bold text-sky-700 mb-2">📦 Yanına Alman Gerekenler:</p>
                                                <ul className="space-y-1">
                                                    {SERVICE_EQUIPMENT[task.serviceType].map((item) => (
                                                        <li key={item} className="text-xs text-sky-800 flex items-center gap-2">
                                                            <span aria-hidden="true">•</span> {item}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-auto flex flex-col gap-3">
                                        {taskTab === 'ACTIVE' && (
                                            <div className="grid grid-cols-2 gap-2">
                                                <a
                                                    href={`tel:${task.patient?.phone}`}
                                                    aria-label={`Hastayı ara: ${task.patient?.name || ''}`}
                                                    className="flex items-center justify-center gap-1.5 bg-sky-50 text-sky-700 hover:bg-sky-100 active:scale-95 py-2.5 rounded-xl text-xs font-bold transition-all duration-150"
                                                >
                                                    <span className="text-sm" aria-hidden="true">📱</span> Ara
                                                </a>
                                                <a
                                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(task.patient?.address || '')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    aria-label={`Haritada yol tarifi al: ${task.patient?.name || ''}`}
                                                    className="flex items-center justify-center gap-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 active:scale-95 py-2.5 rounded-xl text-xs font-bold transition-all duration-150"
                                                >
                                                    <span className="text-sm" aria-hidden="true">🗺️</span> Yol Tarifi
                                                </a>
                                            </div>
                                        )}

                                        <div className="border-t border-slate-100 pt-3">
                                            <label htmlFor={`task-status-${task.id}`} className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                                Görev Durumu
                                            </label>
                                            <select
                                                id={`task-status-${task.id}`}
                                                value={task.status}
                                                aria-label={`Görev durumunu değiştir: ${task.patient?.name || ''}`}
                                                onChange={(e) => updateStatus({ taskId: task.id, status: e.target.value })}
                                                disabled={isUpdating || task.status === 'COMPLETED'}
                                                className="w-full text-xs font-semibold p-2.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer bg-slate-50/50 disabled:opacity-60 transition-all"
                                            >
                                                {TASK_STATUS_OPTIONS.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            <LocationConsentModal
                isOpen={showConsentModal}
                onAccept={handleConsentAccept}
                onDecline={handleConsentDecline}
            />
        </div>
    );
};