/**
 * @file TasksPage.tsx
 * @description Institution view for task scheduling, creation, assignment, and status overview with full a11y support.
 */

import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '../Sidebar';
import { useGetTasks, useCreateTask } from '../../hooks/useTasks';
import { AssignTaskModal } from './AssignTaskModal';
import axiosInstance from '../../api/axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '../../components/FormInput';
import { DataTable, type Column } from '../../components/DataTable';
import toast from 'react-hot-toast';
import { SERVICE_TYPE_OPTIONS, SERVICE_TYPE_SHORT_LABELS } from '../../constants/app.constants';

export const TaskSchema = z.object({
    id: z.string(),
    date: z.string(),
    time: z.string(),
    patient: z.object({ name: z.string(), riskLevel: z.string().optional() }).optional(),
    serviceType: z.string().optional(),
    employee: z.object({ name: z.string().optional(), email: z.string().optional() }).optional(),
    assignedTo: z.object({ name: z.string().optional(), email: z.string().optional() }).optional(),
    description: z.string().nullish(),
    status: z.string(),
});
type Task = z.infer<typeof TaskSchema>;

const TaskFormSchema = z.object({
    patientId: z.string().min(1, 'Hasta seçimi zorunludur.'),
    serviceType: z.string().min(1, 'Hizmet türü seçimi zorunludur.'),
    date: z.string().min(1, 'Tarih zorunludur.'),
    time: z.string().min(1, 'Saat zorunludur.'),
    description: z.string().optional(),
});
type TaskFormData = z.infer<typeof TaskFormSchema>;

export const TasksPage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTaskIdForAssign, setSelectedTaskIdForAssign] = useState<string | null>(null);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

    const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskFormData>({
        resolver: zodResolver(TaskFormSchema),
        defaultValues: { patientId: '', serviceType: '', date: '', time: '', description: '' },
    });

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsModalOpen(false);
            }
        };
        if (isModalOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isModalOpen]);

    const { data: tasks = [], isLoading } = useGetTasks();
    const { mutate: createTaskMutation, isPending: isCreating } = useCreateTask();

    const { data: patients = [] } = useQuery({
        queryKey: ['patientsSelect'],
        queryFn: async () => {
            const response = await axiosInstance.get('/patients');
            return response.data;
        },
    });

    const statusMap: Record<string, { label: string; color: string }> = {
        PENDING: { label: 'Bekliyor', color: 'bg-amber-100 text-amber-800' },
        IN_PROGRESS: { label: 'Devam Ediyor', color: 'bg-sky-100 text-sky-800' },
        COMPLETED: { label: 'Tamamlandı', color: 'bg-emerald-100 text-emerald-800' },
        CANCELLED: { label: 'İptal Edildi', color: 'bg-red-100 text-red-800' },
    };

    const columns: Column<Task>[] = [
        {
            header: 'Tarih & Saat',
            cell: (row) => (
                <div>
                    <div className="font-semibold text-slate-900">{new Date(row.date).toLocaleDateString('tr-TR')}</div>
                    <span className="text-slate-400 text-xs">{row.time}</span>
                </div>
            ),
        },
        {
            header: 'Hasta Adı',
            cell: (row) => (
                <span className="font-medium text-slate-800">
                    {row.patient?.name || 'Bilinmeyen Hasta'}
                    {row.patient?.riskLevel === 'HIGH_RISK' && (
                        <span className="ml-2 bg-red-50 text-red-700 border border-red-200/60 px-2 py-0.5 rounded-full text-[10px] font-bold" title="Yüksek riskli hasta">⚠️ Risk</span>
                    )}
                </span>
            ),
        },
        {
            header: 'Hizmet Türü',
            cell: (row) => (
                <span className="bg-sky-50 text-sky-700 px-2 py-1 rounded-full text-xs font-semibold">
                    {(row.serviceType && SERVICE_TYPE_SHORT_LABELS[row.serviceType]) || '-'}
                </span>
            ),
        },
        {
            header: 'Atanan Çalışan',
            cell: (row) => {
                const assignedEmp = row.employee || row.assignedTo;
                const empName = assignedEmp ? (assignedEmp.name || assignedEmp.email) : null;
                return empName ? (
                    <span className="bg-sky-50 text-sky-700 px-3 py-1 rounded-full text-xs font-semibold border border-sky-200/50">{empName}</span>
                ) : (
                    <span className="text-slate-400 italic text-xs">Henüz atanmadı</span>
                );
            },
        },
        { header: 'Açıklama', cell: (row) => <span className="max-w-xs truncate text-slate-600 text-sm block" title={row.description ?? ''}>{row.description || '-'}</span> },
        {
            header: 'Durum',
            cell: (row) => (
                <span className={`${statusMap[row.status]?.color || 'bg-slate-100 text-slate-800'} px-3 py-1 rounded-full text-xs font-semibold`}>
                    {statusMap[row.status]?.label || row.status}
                </span>
            ),
        },
        {
            header: 'İşlemler',
            className: 'text-right',
            cell: (row) => {
                const assignedEmp = row.employee || row.assignedTo;
                return !assignedEmp ? (
                    <button
                        type="button"
                        onClick={() => { setSelectedTaskIdForAssign(row.id); setIsAssignModalOpen(true); }}
                        aria-label="Göreve çalışan ata"
                        className="px-3.5 py-1.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 active:scale-95 rounded-xl shadow-xs cursor-pointer transition-all duration-150"
                    >
                        Ata
                    </button>
                ) : null;
            },
        },
    ];

    const onSubmitTask = (data: TaskFormData) => {
        createTaskMutation(data, {
            onSuccess: () => {
                setIsModalOpen(false);
                reset();
                toast.success('Görev başarıyla oluşturuldu!');
            },
            onError: (err: any) => toast.error(err.response?.data?.message || 'Hata oluştu.'),
        });
    };

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900">Görev Takibi</h2>
                        <p className="text-sm text-slate-500 mt-1">Kurumunuza ait tüm görevleri buradan yönetebilirsiniz.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        aria-label="Yeni Görev Ekle"
                        className="px-5 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-2xl hover:bg-sky-700 active:scale-95 shadow-md shadow-sky-600/20 cursor-pointer transition-all duration-150 disabled:opacity-50 hover:scale-[1.02]"
                        disabled={isCreating}
                    >
                        {isCreating ? 'Ekleniyor...' : '+ Yeni Görev Ekle'}
                    </button>
                </div>

                <DataTable
                    columns={columns}
                    data={tasks}
                    isLoading={isLoading}
                    emptyMessage="Henüz oluşturulmuş bir görev bulunmuyor."
                    ariaLabel="Görev listesi tablosu"
                />

                {isModalOpen && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="new-task-modal-title"
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
                    >
                        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl transition-all duration-200">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                                <h3 id="new-task-modal-title" className="text-lg font-bold text-slate-900">Yeni Görev Ekle</h3>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    aria-label="Pencereyi kapat"
                                    className="text-slate-400 hover:text-slate-600 text-2xl font-bold cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleSubmit(onSubmitTask)} className="space-y-4">
                                <div>
                                    <label htmlFor="task-patient-select" className="block text-sm font-semibold text-slate-700 mb-1.5">Hasta Seçimi</label>
                                    <select
                                        id="task-patient-select"
                                        {...register('patientId')}
                                        className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white transition-all"
                                    >
                                        <option value="" disabled>Hasta Seçiniz</option>
                                        {patients.filter((p: any) => p.isActive).map((p: any) => (
                                            <option key={p.id} value={p.id}>{p.name} ({p.identityNo})</option>
                                        ))}
                                    </select>
                                    {errors.patientId && <p role="alert" className="text-xs text-red-500 mt-1 font-medium">{errors.patientId.message}</p>}
                                </div>

                                <div>
                                    <label htmlFor="task-service-select" className="block text-sm font-semibold text-slate-700 mb-1.5">Hizmet Türü</label>
                                    <select
                                        id="task-service-select"
                                        {...register('serviceType')}
                                        className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white transition-all"
                                    >
                                        <option value="" disabled>Hizmet Türü Seçiniz</option>
                                        {SERVICE_TYPE_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                    {errors.serviceType && <p role="alert" className="text-xs text-red-500 mt-1 font-medium">{errors.serviceType.message}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="Tarih" type="date" register={register('date')} error={errors.date?.message} />
                                    <FormInput label="Saat" type="time" register={register('time')} error={errors.time?.message} />
                                </div>

                                <div>
                                    <label htmlFor="task-desc-input" className="block text-sm font-semibold text-slate-700 mb-1.5">Görev Açıklaması</label>
                                    <textarea
                                        id="task-desc-input"
                                        placeholder="Yapılacak işlem detayları..."
                                        {...register('description')}
                                        className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none bg-white transition-all"
                                        rows={3}
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        aria-label="İptal"
                                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 active:scale-95 cursor-pointer transition-all duration-150"
                                        disabled={isCreating}
                                    >
                                        İptal
                                    </button>
                                    <button
                                        type="submit"
                                        aria-label="Görevi Kaydet"
                                        className="px-5 py-2 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 active:scale-95 cursor-pointer shadow-md shadow-sky-600/20 disabled:opacity-50 transition-all duration-150"
                                        disabled={isCreating}
                                    >
                                        {isCreating ? 'Kaydediliyor...' : 'Kaydet'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {selectedTaskIdForAssign && (
                    <AssignTaskModal
                        taskId={selectedTaskIdForAssign}
                        isOpen={isAssignModalOpen}
                        onClose={() => {
                            setSelectedTaskIdForAssign(null);
                            setIsAssignModalOpen(false);
                        }}
                    />
                )}
            </main>
        </div>
    );
};