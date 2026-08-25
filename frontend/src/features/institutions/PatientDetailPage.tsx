/**
 * @file PatientDetailPage.tsx
 * @description Institution view for inspecting and modifying detailed patient records and address information.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sidebar } from '../Sidebar';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getPatientById, updatePatient, deletePatient } from '../../api/patients';
import { FormInput } from '../../components/FormInput';
import { ConfirmationModal } from '../../components/ConfirmationModal';
import toast from 'react-hot-toast';

const PatientFormDataSchema = z.object({
    name: z.string().min(1, 'Ad Soyad zorunludur'),
    identityNo: z.string().length(11, 'T.C. Kimlik No 11 haneli olmalıdır'),
    phone: z.string().min(10, 'Geçerli bir telefon numarası giriniz'),
    address: z.string().min(5, 'Geçerli bir adres giriniz'),
    description: z.string().optional(),
});

type PatientFormData = z.infer<typeof PatientFormDataSchema>;

export const PatientDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: patient, isLoading, error } = useQuery({
        queryKey: ['patientDetails', id],
        queryFn: () => getPatientById(id as string),
        enabled: !!id,
    });

    const { register, handleSubmit, reset, formState: { errors } } = useForm<PatientFormData>({
        resolver: zodResolver(PatientFormDataSchema),
        defaultValues: {
            name: '',
            identityNo: '',
            phone: '',
            address: '',
            description: '',
        },
    });

    useEffect(() => {
        if (patient) {
            reset(patient);
        }
    }, [patient, reset]);

    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);

    const toggleActiveMutation = useMutation({
        mutationFn: () => updatePatient(id as string, { isActive: !patient?.isActive }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patientDetails', id] });
            toast.success('Hasta durumu güncellendi.');
        },
        onError: () => toast.error('Hasta durumu güncellenirken bir hata oluştu.'),
    });

    const savePatientMutation = useMutation({
        mutationFn: (data: PatientFormData) => updatePatient(id as string, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patientDetails', id] });
            setIsEditing(false);
            toast.success('Hasta bilgileri başarıyla güncellendi.');
        },
        onError: () => toast.error('Güncelleme yapılırken hata oluştu.'),
    });

    const deletePatientMutation = useMutation({
        mutationFn: () => deletePatient(id as string),
        onSuccess: () => {
            toast.success('Hasta sistemden tamamen silindi.');
            setIsDeleteModalOpen(false);
            navigate('/institution-panel/patients');
        },
        onError: () => {
            toast.error('Hasta silinirken bir hata oluştu.');
            setIsDeleteModalOpen(false);
        },
    });

    const onSubmit = (data: PatientFormData) => {
        savePatientMutation.mutate(data);
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <main className="flex-1 p-8 flex justify-center items-center">
                    <span className="text-gray-500 font-medium">Veriler yükleniyor...</span>
                </main>
            </div>
        );
    }

    if (error || !patient) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <main className="flex-1 p-8">
                    <div className="p-4 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">
                        {error ? (error as Error).message : 'Hasta bulunamadı.'}
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/institution-panel/patients')} className="p-2 text-gray-500 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                            ← Geri
                        </button>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Hasta Detayları</h2>
                            <p className="text-sm text-gray-500">Hastaya ait tüm bilgileri buradan görüntüleyebilir ve düzenleyebilirsiniz.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsDeleteModalOpen(true)}
                        disabled={deletePatientMutation.isPending}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-4 py-2 rounded-xl text-xs border border-red-200 transition-all cursor-pointer disabled:opacity-50"
                    >
                        🗑️ Hastayı Sil
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{patient.name}</h3>
                            <p className="text-sm text-gray-500 mt-1">Sisteme Kayıt: {new Date(patient.createdAt).toLocaleDateString('tr-TR')}</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                type={isEditing ? 'submit' : 'button'}
                                form={isEditing ? 'patient-form' : undefined}
                                disabled={savePatientMutation.isPending}
                                className="px-4 py-1.5 text-sm font-semibold rounded-full bg-sky-600 text-white hover:bg-sky-700 cursor-pointer shadow-sm transition-colors disabled:opacity-50"
                                onClick={(e) => {
                                    if (!isEditing) {
                                        e.preventDefault();
                                        setIsEditing(true);
                                    }
                                }}
                            >
                                {isEditing ? (savePatientMutation.isPending ? '💾 Kaydediliyor...' : '💾 Kaydet') : '✏️ Düzenle'}
                            </button>
                            <button
                                onClick={() => toggleActiveMutation.mutate()}
                                disabled={toggleActiveMutation.isPending}
                                className={`px-4 py-1.5 text-sm font-semibold rounded-full cursor-pointer transition-colors shadow-sm disabled:opacity-50 ${patient.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                            >
                                {toggleActiveMutation.isPending ? 'İşleniyor...' : (patient.isActive ? 'Aktif (Pasife Al)' : 'Pasif (Aktife Al)')}
                            </button>
                        </div>
                    </div>

                    <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Ad Soyad</label>
                            {isEditing ? (
                                <FormInput label="" type="text" register={register('name')} error={errors.name?.message} />
                            ) : (
                                <p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{patient.name}</p>
                            )}
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">T.C. Kimlik No</label>
                            {isEditing ? (
                                <FormInput label="" type="text" register={register('identityNo')} error={errors.identityNo?.message} />
                            ) : (
                                <p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{patient.identityNo}</p>
                            )}
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Telefon Numarası</label>
                            {isEditing ? (
                                <FormInput label="" type="tel" register={register('phone')} error={errors.phone?.message} />
                            ) : (
                                <p className="text-base font-medium text-gray-900 bg-gray-50 p-3 rounded-lg border border-gray-100">{patient.phone}</p>
                            )}
                        </div>

                        <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Açık Adres</label>
                            {isEditing ? (
                                <div>
                                    <textarea
                                        {...register('address')}
                                        className={`w-full bg-white p-3 rounded-lg border focus:outline-none text-gray-800 min-h-[4rem] ${errors.address ? 'border-red-500 focus:border-red-500' : 'border-sky-400'}`}
                                    />
                                    {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address.message}</p>}
                                </div>
                            ) : (
                                <p className="text-base text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-100 min-h-[3rem]">{patient.address}</p>
                            )}
                        </div>

                        <div className="space-y-1 md:col-span-2">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Özel Açıklama / Notlar</label>
                            {isEditing ? (
                                <textarea
                                    {...register('description')}
                                    className="w-full bg-white p-3 rounded-lg border border-sky-400 focus:outline-none text-gray-800 min-h-[4rem]"
                                />
                            ) : (
                                <p className="text-base text-gray-800 bg-yellow-50 p-3 rounded-lg border border-yellow-100 min-h-[4rem]">
                                    {patient.description || <span className="text-gray-400 italic">Bu hasta için herhangi bir not eklenmemiş.</span>}
                                </p>
                            )}
                        </div>
                    </form>
                </div>

                <ConfirmationModal
                    isOpen={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onConfirm={() => deletePatientMutation.mutate()}
                    isLoading={deletePatientMutation.isPending}
                    title="Hastayı Sil"
                    message="Bu hastayı veritabanından kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
                    confirmText="Evet, Sil"
                    cancelText="Vazgeç"
                    confirmVariant="danger"
                />
            </main>
        </div>
    );
};