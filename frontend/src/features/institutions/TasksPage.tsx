/**
 * @file TasksPage.tsx
 * @description Institution view for task scheduling, creation, assignment, and status overview.
 */

import React, { useState } from 'react';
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

export const TaskSchema = z.object({
    id: z.string(),
    date: z.string(),
    time: z.string(),
    patient: z.object({ name: z.string() }).optional(),
    employee: z.object({ name: z.string().optional(), email: z.string().optional() }).optional(),
    assignedTo: z.object({ name: z.string().optional(), email: z.string().optional() }).optional(),
    description: z.string(),
    status: z.string(),
});
type Task = z.infer<typeof TaskSchema>;

const TaskFormSchema = z.object({
    patientId: z.string().min(1, 'Hasta seçimi zorunludur.'),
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
        defaultValues: { patientId: '', date: '', time: '', description: '' },
    });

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
        PENDING: { label: 'Bekliyor', color: 'bg-yellow-100 text-yellow-800' },
        IN_PROGRESS: { label: 'Devam Ediyor', color: 'bg-sky-100 text-sky-800' },
        COMPLETED: { label: 'Tamamlandı', color: 'bg-green-100 text-green-800' },
        CANCELLED: { label: 'İptal Edildi', color: 'bg-red-100 text-red-800' },
    };

    const columns: Column<Task>[] = [
        {
            header: 'Tarih & Saat',
            cell: (row) => (
                <>
                    <div className="font-medium text-gray-900">{new Date(row.date).toLocaleDateString('tr-TR')}</div>
                    <span className="text-gray-500 text-xs">{row.time}</span>
                </>
            ),
        },
        { header: 'Hasta Adı', cell: (row) => row.patient?.name || 'Bilinmeyen Hasta' },
        {
            header: 'Atanan Çalışan',
            cell: (row) => {
                const assignedEmp = row.employee || row.assignedTo;
                const empName = assignedEmp ? (assignedEmp.name || assignedEmp.email) : null;
                return empName ? (
                    <span className="bg-sky-100 text-sky-800 px-2.5 py-1 rounded-md text-xs font-medium">{empName}</span>
                ) : (
                    <span className="text-gray-400 italic text-xs">Henüz atanmadı</span>
                );
            },
        },
        { header: 'Açıklama', cell: (row) => <span className="max-w-xs truncate" title={row.description}>{row.description || '-'}</span> },
        {
            header: 'Durum',
            cell: (row) => (
                <span className={`${statusMap[row.status]?.color || 'bg-gray-100 text-gray-800'} px-2.5 py-1 rounded-full text-xs font-semibold`}>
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
                        onClick={() => { setSelectedTaskIdForAssign(row.id); setIsAssignModalOpen(true); }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-xs cursor-pointer transition-colors"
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
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8 space-y-6">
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

                <DataTable columns={columns} data={tasks} isLoading={isLoading} emptyMessage="Henüz oluşturulmuş bir görev bulunmuyor." />

                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h3 className="text-lg font-bold mb-4">Yeni Görev Ekle</h3>
                            <form onSubmit={handleSubmit(onSubmitTask)} className="space-y-4">
                                <div>
                                    <select {...register('patientId')} className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white">
                                        <option value="" disabled>Hasta Seçiniz</option>
                                        {patients.map((p: any) => (
                                            <option key={p.id} value={p.id}>{p.name} ({p.identityNo})</option>
                                        ))}
                                    </select>
                                    {errors.patientId && <p className="text-xs text-red-500 mt-1">{errors.patientId.message}</p>}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="Tarih" type="date" register={register('date')} error={errors.date?.message} />
                                    <FormInput label="Saat" type="time" register={register('time')} error={errors.time?.message} />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Görev Açıklaması</label>
                                    <textarea placeholder="Yapılacak işlem detayları..." {...register('description')} className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none" rows={3} />
                                </div>
                                <div className="flex justify-end gap-3 mt-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer" disabled={isCreating}>İptal</button>
                                    <button type="submit" className="px-4 py-2 text-sm text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer disabled:opacity-50" disabled={isCreating}>{isCreating ? 'Kaydediliyor...' : 'Kaydet'}</button>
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