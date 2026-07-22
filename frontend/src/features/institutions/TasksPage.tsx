import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { InstitutionSidebar } from './InstitutionSidebar';
import { useGetTasks, useCreateTask } from '../../hooks/useTasks';
import { AssignTaskModal } from './AssignTaskModal';
import axiosInstance from '../../api/axios';

export const TasksPage: React.FC = () => {
    // UI State'leri (Yeni Görev Modalı)
    const [isModalOpen, setIsModalOpen] = useState(false);

    // UI State'leri (Çalışan Atama Modalı)
    const [selectedTaskIdForAssign, setSelectedTaskIdForAssign] = useState<string | null>(null);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

    // Form State'leri
    const [patientId, setPatientId] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [description, setDescription] = useState('');

    // 1. React Query ile Görevleri Çekme
    const { data: tasks = [], isLoading } = useGetTasks();

    // 2. React Query ile Yeni Görev Oluşturma
    const { mutate: createTaskMutation, isPending: isCreating } = useCreateTask();

    // 3. Modal içindeki dropdown için Hastaları Çekme
    const { data: patients = [] } = useQuery({
        queryKey: ['patientsSelect'],
        queryFn: async () => {
            const response = await axiosInstance.get('/patients');
            return response.data;
        }
    });

    const handleCreateTask = (e: React.FormEvent) => {
        e.preventDefault();

        createTaskMutation(
            { patientId, date, time, description },
            {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setPatientId(''); setDate(''); setTime(''); setDescription('');
                    alert('Görev başarıyla oluşturuldu!');
                },
                onError: (err: any) => {
                    console.error(err);
                    alert(err.response?.data?.message || 'Görev oluşturulurken hata oluştu.');
                }
            }
        );
    };

    // Atama Modalı Açma / Kapama İşlevleri
    const handleOpenAssignModal = (taskId: string) => {
        setSelectedTaskIdForAssign(taskId);
        setIsAssignModalOpen(true);
    };

    const handleCloseAssignModal = () => {
        setSelectedTaskIdForAssign(null);
        setIsAssignModalOpen(false);
    };

    const statusMap: Record<string, { label: string, color: string }> = {
        PENDING: { label: 'Bekliyor', color: 'bg-yellow-100 text-yellow-800' },
        IN_PROGRESS: { label: 'Devam Ediyor', color: 'bg-sky-100 text-sky-800' },
        COMPLETED: { label: 'Tamamlandı', color: 'bg-green-100 text-green-800' },
        CANCELLED: { label: 'İptal Edildi', color: 'bg-red-100 text-red-800' }
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <InstitutionSidebar />
            <main className="flex-1 p-8 space-y-6">

                {/* Üst Kısım */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Görev Takibi</h2>
                        <p className="text-sm text-gray-500">Kurumunuza ait tüm görevleri buradan yönetebilirsiniz.</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 shadow-md cursor-pointer transition-colors"
                        disabled={isCreating}
                    >
                        {isCreating ? 'Ekleniyor...' : '+ Yeni Görev Ekle'}
                    </button>
                </div>

                {/* Tablo Alanı */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                <th className="p-4">Tarih & Saat</th>
                                <th className="p-4">Hasta Adı</th>
                                <th className="p-4">Atanan Çalışan</th>
                                <th className="p-4">Açıklama</th>
                                <th className="p-4">Durum</th>
                                <th className="p-4 text-right">İşlemler</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400">Yükleniyor...</td>
                                </tr>
                            ) : tasks.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-400">Henüz oluşturulmuş bir görev bulunmuyor.</td>
                                </tr>
                            ) : (
                                tasks.map((task: any) => {
                                    // Çalışan verisini yakala
                                    const assignedEmp = task.employee || task.assignedTo;

                                    // Önce isme bak, isim yoksa email'i al!
                                    const empName = assignedEmp
                                        ? (assignedEmp.name || assignedEmp.email)
                                        : null;

                                    return (
                                        <tr key={task.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="p-4 font-medium text-gray-900">
                                                {new Date(task.date).toLocaleDateString('tr-TR')} <br />
                                                <span className="text-gray-500 text-xs">{task.time}</span>
                                            </td>
                                            <td className="p-4">{task.patient?.name || 'Bilinmeyen Hasta'}</td>
                                            <td className="p-4">
                                                {empName ? (
                                                    <span className="bg-sky-100 text-sky-800 px-2.5 py-1 rounded-md text-xs font-medium">
                                                        {empName}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 italic text-xs">Henüz atanmadı</span>
                                                )}
                                            </td>
                                            <td className="p-4 max-w-xs truncate" title={task.description}>
                                                {task.description || '-'}
                                            </td>
                                            <td className="p-4">
                                                <span className={`${statusMap[task.status]?.color || 'bg-gray-100 text-gray-800'} px-2.5 py-1 rounded-full text-xs font-semibold`}>
                                                    {statusMap[task.status]?.label || task.status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right">
                                                {!empName && (
                                                    <button
                                                        onClick={() => handleOpenAssignModal(task.id)}
                                                        className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-xs cursor-pointer transition-colors"
                                                    >
                                                        Ata
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </main>

            {/* Yeni Görev Modalı */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-lg font-bold mb-4">Yeni Görev Ekle</h3>
                        <form onSubmit={handleCreateTask} className="space-y-4">

                            <select
                                value={patientId}
                                onChange={(e) => setPatientId(e.target.value)}
                                className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white"
                                required
                            >
                                <option value="" disabled>Hasta Seçiniz</option>
                                {patients.map((p: any) => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.identityNo})</option>
                                ))}
                            </select>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Tarih</label>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Saat</label>
                                    <input
                                        type="time"
                                        value={time}
                                        onChange={(e) => setTime(e.target.value)}
                                        className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Görev Açıklaması</label>
                                <textarea
                                    placeholder="Yapılacak işlem detayları..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full border p-2 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none"
                                    rows={3}
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
                                    disabled={isCreating}
                                >
                                    İptal
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-sm text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer"
                                    disabled={isCreating}
                                >
                                    {isCreating ? 'Kaydediliyor...' : 'Kaydet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Çalışan Atama Modalı */}
            {selectedTaskIdForAssign && (
                <AssignTaskModal
                    taskId={selectedTaskIdForAssign}
                    isOpen={isAssignModalOpen}
                    onClose={handleCloseAssignModal}
                />
            )}
        </div>
    );
};