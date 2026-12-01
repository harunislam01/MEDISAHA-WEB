/**
 * @file EmployeeDetail.tsx
 * @description Institution-facing view for employee profile edits, task history, and payroll calculation with full a11y and skeleton loading.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Sidebar } from '../Sidebar';
import { useGetEmployee, useUpdateEmployee } from '../../hooks/useEmployees';
import axiosInstance from '../../api/axios';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '../../components/FormInput';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import { getTaskCommission } from '../../constants/app.constants';
import { FormSkeleton, TableSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import toast from 'react-hot-toast';

const EmployeeFormDataSchema = z.object({
    name: z.string().min(1, 'Ad Soyad zorunludur'),
    email: z.string().email('Geçerli bir e-posta giriniz'),
    phone: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof EmployeeFormDataSchema>;

interface TaskDetailItem {
    id: string;
    status: string;
    description?: string;
    serviceType?: string;
    date?: string;
    createdAt?: string;
    notes?: string;
    patient?: {
        name?: string;
        address?: string;
    };
}

export const EmployeeDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: employee, isLoading: isEmpLoading } = useGetEmployee(id);
    const { mutateAsync: updateEmployeeMutation } = useUpdateEmployee();

    const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EmployeeFormData>({
        resolver: zodResolver(EmployeeFormDataSchema),
        defaultValues: { name: '', email: '', phone: '' },
    });

    useEffect(() => {
        if (employee) {
            const emp = employee as any;
            reset({
                name: emp.name || (emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : ''),
                email: emp.email || emp.user?.email || '',
                phone: emp.phone || emp.user?.phone || '',
            });
        }
    }, [employee, reset]);

    const { data: tasks = [], isLoading: isTasksLoading } = useQuery({
        queryKey: ['employeeTasks', id],
        queryFn: async () => {
            const { data } = await axiosInstance.get(`/tasks/employee/${id}`);
            return Array.isArray(data) ? data : (data?.data || []);
        },
        enabled: !!id,
        staleTime: 1000 * 60 * 5,
    });

    const onSubmit = async (formData: EmployeeFormData) => {
        if (!id) return;
        try {
            await updateEmployeeMutation({ id, data: formData });
            toast.success('Çalışan bilgileri başarıyla güncellendi.');
        } catch {
            toast.error('Güncelleme sırasında hata oluştu.');
        }
    };

    const deleteMutation = useMutation({
        mutationFn: async () => {
            await axiosInstance.delete(`/employees/${id}`);
        },
        onSuccess: () => {
            toast.success('Çalışan başarıyla sistemden silindi.');
            setIsConfirmModalOpen(false);
            navigate('/institution-panel/employees');
        },
        onError: () => {
            toast.error('Silme işleminde hata oluştu.');
            setIsConfirmModalOpen(false);
        },
    });

    const typedTasks = tasks as TaskDetailItem[];
    const completedTasks = typedTasks.filter((t) => t.status === 'COMPLETED' || t.status === 'TAMAMLANDI');
    const totalEarnings = completedTasks.reduce((sum, t) => sum + getTaskCommission(t.serviceType), 0);

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl">
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-100 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-200">
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900">Çalışan Detay & Yönetim</h2>
                        <p className="text-sm text-slate-500 mt-1">Personel kişisel bilgileri, finansal durumu ve görev geçmişi.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsConfirmModalOpen(true)}
                        aria-label="Çalışanı sistemden sil"
                        className="bg-red-50 hover:bg-red-100 active:scale-95 text-red-600 font-bold px-4 py-2.5 rounded-2xl text-xs border border-red-200 transition-all duration-150 cursor-pointer shadow-xs"
                    >
                        🗑️ Çalışanı Sistemden Sil
                    </button>
                </div>

                {isEmpLoading ? (
                    <FormSkeleton />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4">
                            <h3 className="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">Kişisel Bilgiler</h3>
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                <FormInput label="Ad Soyad" type="text" register={register('name')} error={errors.name?.message} />
                                <FormInput label="E-posta" type="email" register={register('email')} error={errors.email?.message} />
                                <FormInput label="Telefon" type="text" register={register('phone')} error={errors.phone?.message} />

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    aria-label="Bilgileri Güncelle"
                                    className="w-full bg-sky-600 hover:bg-sky-700 active:scale-95 text-white font-bold py-3 rounded-2xl text-xs transition-all duration-150 cursor-pointer shadow-md shadow-sky-600/20 disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Güncelleniyor...' : 'Bilgileri Güncelle'}
                                </button>
                            </form>
                        </div>

                        <div className="lg:col-span-2 space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs hover:border-slate-200 transition-all duration-200">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Toplam Hakediş</span>
                                    <p className="text-3xl font-extrabold text-emerald-600 mt-2">{totalEarnings} TL</p>
                                </div>
                                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs hover:border-slate-200 transition-all duration-200">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tamamlanan Görev</span>
                                    <p className="text-3xl font-extrabold text-slate-800 mt-2">{completedTasks.length}</p>
                                </div>
                            </div>

                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                                {isTasksLoading ? (
                                    <TableSkeleton rows={3} columns={3} />
                                ) : typedTasks.length === 0 ? (
                                    <EmptyState
                                        title="Görev Bulunmuyor"
                                        description="Bu personele henüz atanmış bir görev kaydı bulunmuyor."
                                        icon="calendar"
                                    />
                                ) : (
                                    typedTasks.map((t) => (
                                        <div key={t.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs hover:border-slate-200 transition-all duration-150">
                                            <div
                                                role="button"
                                                tabIndex={0}
                                                aria-expanded={expandedTaskId === t.id}
                                                aria-label={`Görev detayı: ${t.description || 'Saha Görevi'}`}
                                                onClick={() => setExpandedTaskId(expandedTaskId === t.id ? null : t.id)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' || e.key === ' ') {
                                                        e.preventDefault();
                                                        setExpandedTaskId(expandedTaskId === t.id ? null : t.id);
                                                    }
                                                }}
                                                className="p-4 hover:bg-slate-50/70 cursor-pointer flex justify-between items-center text-xs outline-none focus:ring-2 focus:ring-sky-500 focus:ring-inset"
                                            >
                                                <div className="flex flex-col gap-1">
                                                    <span className="font-semibold text-slate-800 text-sm">{t.description || 'Saha Görevi'}</span>
                                                    <span className="text-slate-400">{new Date(t.date || t.createdAt || '').toLocaleDateString('tr-TR')}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className={`font-bold px-3 py-1 rounded-full text-xs ${
                                                        t.status === 'COMPLETED' || t.status === 'TAMAMLANDI'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : t.status === 'PENDING' || t.status === 'BEKLİYOR'
                                                                ? 'bg-amber-100 text-amber-700'
                                                                : 'bg-sky-100 text-sky-700'
                                                    }`}>
                                                        {t.status}
                                                    </span>
                                                    <span className="text-slate-400 text-base font-bold" aria-hidden="true">
                                                        {expandedTaskId === t.id ? '▲' : '▼'}
                                                    </span>
                                                </div>
                                            </div>

                                            {expandedTaskId === t.id && (
                                                <div className="p-4 bg-slate-50/50 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                                    <div>
                                                        <span className="block text-slate-400 font-semibold mb-1">Hasta Bilgisi</span>
                                                        <span className="text-slate-800 font-medium">{t.patient?.name || 'Belirtilmemiş'}</span>
                                                    </div>
                                                    <div>
                                                        <span className="block text-slate-400 font-semibold mb-1">Görev Adresi</span>
                                                        <span className="text-slate-800">{t.patient?.address || 'Adres bilgisi bulunmuyor'}</span>
                                                    </div>
                                                    <div className="md:col-span-2">
                                                        <span className="block text-slate-400 font-semibold mb-1">Saha Notu / Açıklama</span>
                                                        <span className="text-slate-800 bg-white p-3 rounded-xl block border border-slate-100 min-h-[3rem]">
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
                )}

                <ConfirmationModal
                    isOpen={isConfirmModalOpen}
                    onClose={() => setIsConfirmModalOpen(false)}
                    onConfirm={() => deleteMutation.mutate()}
                    isLoading={deleteMutation.isPending}
                    title="Çalışanı Sil"
                    message="Bu çalışanı ve ilişkili tüm verilerini silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
                    confirmText="Evet, Sil"
                    cancelText="Vazgeç"
                    confirmVariant="danger"
                />
            </main>
        </div>
    );
};