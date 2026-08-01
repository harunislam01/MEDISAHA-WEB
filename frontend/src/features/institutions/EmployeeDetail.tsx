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
import toast from 'react-hot-toast';

// ZOD ŞEMALARI
const EmployeeResponseSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    user: z.object({
        email: z.string().optional(),
        phone: z.string().optional(),
    }).optional(),
}).passthrough();

type EmployeeResponse = z.infer<typeof EmployeeResponseSchema>;

const EmployeeFormDataSchema = z.object({
    name: z.string().min(1, 'Ad Soyad zorunludur'),
    email: z.string().email('Geçerli bir e-posta giriniz'),
    phone: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof EmployeeFormDataSchema>;

const TaskSchema = z.object({
    id: z.string(),
    status: z.string(),
    description: z.string().optional(),
    date: z.string().optional(),
    createdAt: z.string().optional(),
    notes: z.string().optional(),
    patient: z.object({
        name: z.string().optional(),
        address: z.string().optional(),
    }).optional(),
}).passthrough();

type TaskItem = z.infer<typeof TaskSchema>;

const UNIT_PRICE = 250;

export const EmployeeDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: employee, isLoading: isEmpLoading } = useGetEmployee(id);
    const { mutateAsync: updateEmployeeMutation } = useUpdateEmployee();

    const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<EmployeeFormData>({
        resolver: zodResolver(EmployeeFormDataSchema),
        defaultValues: { name: '', email: '', phone: '' }
    });

    useEffect(() => {
        if (employee) {
            const emp = employee as EmployeeResponse;
            reset({
                name: emp.name || (emp.firstName ? `${emp.firstName} ${emp.lastName || ''}`.trim() : ''),
                email: emp.email || emp.user?.email || '',
                phone: emp.phone || emp.user?.phone || ''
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
        } catch (err) {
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
        }
    });

    if (isEmpLoading) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <main className="flex-1 flex items-center justify-center">
                    <span className="text-gray-500 font-medium animate-pulse">Personel bilgileri yükleniyor...</span>
                </main>
            </div>
        );
    }

    const completedTasks = tasks.filter((t: TaskItem) => t.status === 'COMPLETED' || t.status === 'TAMAMLANDI');
    const totalEarnings = completedTasks.length * UNIT_PRICE;

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8 space-y-6">

                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-extrabold text-gray-900">Çalışan Detay & Yönetim</h2>
                        <p className="text-sm text-gray-500 mt-1">Personel kişisel bilgileri, finansal durumu ve görev geçmişi.</p>
                    </div>
                    <button
                        onClick={() => setIsConfirmModalOpen(true)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-4 py-2.5 rounded-xl text-xs border border-red-200 transition-all cursor-pointer"
                    >
                        🗑️ Çalışanı Sistemden Sil
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
                        <h3 className="font-bold text-gray-800 text-base border-b border-gray-100 pb-3">Kişisel Bilgiler</h3>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <FormInput label="Ad Soyad" type="text" register={register('name')} error={errors.name?.message} />
                            <FormInput label="E-posta" type="email" register={register('email')} error={errors.email?.message} />
                            <FormInput label="Telefon" type="text" register={register('phone')} error={errors.phone?.message} />

                            <button type="submit" disabled={isSubmitting} className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-3 rounded-xl text-xs transition-all cursor-pointer shadow-md disabled:opacity-50">
                                {isSubmitting ? 'Güncelleniyor...' : 'Bilgileri Güncelle'}
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Toplam Hakediş</span>
                                <p className="text-3xl font-extrabold text-emerald-600 mt-2">{totalEarnings} TL</p>
                            </div>
                            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
                                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tamamlanan Görev</span>
                                <p className="text-3xl font-extrabold text-slate-800 mt-2">{completedTasks.length}</p>
                            </div>
                        </div>

                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                            {isTasksLoading ? (
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                                    <p className="text-xs text-gray-500 animate-pulse">Görev geçmişi yükleniyor...</p>
                                </div>
                            ) : tasks.length === 0 ? (
                                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                                    <p className="text-xs text-gray-500">Bu çalışana ait henüz atanmış bir görev bulunmuyor.</p>
                                </div>
                            ) : (
                                tasks.map((t: TaskItem) => (
                                    <div key={t.id} className="bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden transition-all">
                                        <div onClick={() => setExpandedTaskId(expandedTaskId === t.id ? null : t.id)} className="p-4 hover:bg-gray-100/70 cursor-pointer flex justify-between items-center text-xs">
                                            <div className="flex flex-col gap-1">
                                                <span className="font-semibold text-gray-800 text-sm">{t.description || 'Saha Görevi'}</span>
                                                <span className="text-gray-500">{new Date(t.date || t.createdAt || '').toLocaleDateString('tr-TR')}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className={`font-bold px-3 py-1 rounded-full ${t.status === 'COMPLETED' || t.status === 'TAMAMLANDI' ? 'bg-emerald-100 text-emerald-700' : t.status === 'PENDING' || t.status === 'BEKLİYOR' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'}`}>
                                                    {t.status}
                                                </span>
                                                <span className="text-gray-400 text-lg">{expandedTaskId === t.id ? '▴' : '▾'}</span>
                                            </div>
                                        </div>

                                        {expandedTaskId === t.id && (
                                            <div className="p-4 bg-white border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs animate-fadeIn">
                                                <div><span className="block text-gray-400 font-semibold mb-1">Hasta Bilgisi</span><span className="text-gray-800 font-medium">{t.patient?.name || 'Belirtilmemiş'}</span></div>
                                                <div><span className="block text-gray-400 font-semibold mb-1">Görev Adresi</span><span className="text-gray-800">{t.patient?.address || 'Adres bilgisi bulunmuyor'}</span></div>
                                                <div className="md:col-span-2"><span className="block text-gray-400 font-semibold mb-1">Saha Notu / Açıklama</span><span className="text-gray-800 bg-gray-50 p-3 rounded-xl block border border-gray-100 min-h-[3rem]">{t.notes || t.description || 'Bu görev için ek bir açıklama girilmemiş.'}</span></div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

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