/**
 * @file PatientDetailPage.tsx
 * @description Institution view for inspecting and modifying detailed patient records and address information with a11y support.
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
import { FormSkeleton } from '../../components/Skeleton';
import toast from 'react-hot-toast';
import { RISK_LEVEL_OPTIONS } from '../../constants/app.constants';

const PatientFormDataSchema = z.object({
    name: z.string().min(1, 'Ad Soyad zorunludur'),
    identityNo: z.string().length(11, 'T.C. Kimlik No 11 haneli olmalıdır'),
    phone: z.string().min(10, 'Geçerli bir telefon numarası giriniz'),
    address: z.string().min(5, 'Geçerli bir adres giriniz'),
    description: z.string().optional(),
    riskLevel: z.enum(['SAFE', 'CAUTION', 'HIGH_RISK']),
    riskNote: z.string().max(500, 'Risk notu en fazla 500 karakter olabilir').optional(),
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
            riskLevel: 'SAFE',
            riskNote: '',
        },
    });

    useEffect(() => {
        if (patient) {
            // API'den dönen description/riskNote boş kayıtlarda null gelir; zod string beklediği için
            // doğrudan reset(patient) yapılırsa form doğrulaması sessizce başarısız olurdu ("Kaydet" çalışmazdı).
            reset({
                name: patient.name,
                identityNo: patient.identityNo,
                phone: patient.phone,
                address: patient.address,
                description: patient.description ?? '',
                riskLevel: patient.riskLevel ?? 'SAFE',
                riskNote: patient.riskNote ?? '',
            });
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

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/institution-panel/patients')}
                            aria-label="Hasta listesine geri dön"
                            className="p-2.5 text-slate-500 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 active:scale-95 transition-all duration-150 cursor-pointer shadow-xs"
                        >
                            ← Geri
                        </button>
                        <div>
                            <h2 className="text-2xl font-extrabold text-slate-900">Hasta Detayları</h2>
                            <p className="text-sm text-slate-500 mt-0.5">Hastaya ait tüm bilgileri buradan görüntüleyebilir ve düzenleyebilirsiniz.</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsDeleteModalOpen(true)}
                        disabled={deletePatientMutation.isPending}
                        aria-label="Hastayı kalıcı olarak sil"
                        className="bg-red-50 hover:bg-red-100 active:scale-95 text-red-600 font-bold px-4 py-2.5 rounded-2xl text-xs border border-red-200 transition-all duration-150 cursor-pointer disabled:opacity-50 shadow-xs"
                    >
                        🗑️ Hastayı Sil
                    </button>
                </div>

                {isLoading ? (
                    <FormSkeleton />
                ) : error || !patient ? (
                    <div className="p-4 rounded-2xl text-sm text-red-700 bg-red-50 border border-red-200" role="alert">
                        {error ? (error as Error).message : 'Hasta bulunamadı.'}
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl shadow-xs border border-slate-100 overflow-hidden transition-all duration-200">
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                                    {patient.name}
                                    {patient.riskLevel && patient.riskLevel !== 'SAFE' && (
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${RISK_LEVEL_OPTIONS.find((o) => o.value === patient.riskLevel)?.badge ?? ''}`}>
                                            {patient.riskLevel === 'HIGH_RISK' ? '⚠️ ' : '⚡ '}
                                            {RISK_LEVEL_OPTIONS.find((o) => o.value === patient.riskLevel)?.label}
                                        </span>
                                    )}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">Sisteme Kayıt: {new Date(patient.createdAt).toLocaleDateString('tr-TR')}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    type={isEditing ? 'submit' : 'button'}
                                    form={isEditing ? 'patient-form' : undefined}
                                    disabled={savePatientMutation.isPending}
                                    aria-label={isEditing ? 'Değişiklikleri kaydet' : 'Hasta bilgilerini düzenle'}
                                    className="px-4 py-2 text-xs font-bold rounded-2xl bg-sky-600 text-white hover:bg-sky-700 active:scale-95 cursor-pointer shadow-md shadow-sky-600/20 transition-all duration-150 disabled:opacity-50"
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
                                    type="button"
                                    onClick={() => toggleActiveMutation.mutate()}
                                    disabled={toggleActiveMutation.isPending}
                                    aria-label={`Hasta durumunu ${patient.isActive ? 'pasif' : 'aktif'} yap`}
                                    className={`px-4 py-2 text-xs font-bold rounded-2xl cursor-pointer active:scale-95 transition-all duration-150 shadow-xs disabled:opacity-50 ${
                                        patient.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'
                                    }`}
                                >
                                    {toggleActiveMutation.isPending ? 'İşleniyor...' : (patient.isActive ? 'Aktif (Pasife Al)' : 'Pasif (Aktife Al)')}
                                </button>
                            </div>
                        </div>

                        <form id="patient-form" onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1 md:col-span-2">
                                <label htmlFor="pat-name" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ad Soyad</label>
                                {isEditing ? (
                                    <FormInput label="" id="pat-name" type="text" register={register('name')} error={errors.name?.message} />
                                ) : (
                                    <p className="text-base font-semibold text-slate-800 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">{patient.name}</p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="pat-tc" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">T.C. Kimlik No</label>
                                {isEditing ? (
                                    <FormInput label="" id="pat-tc" type="text" register={register('identityNo')} error={errors.identityNo?.message} />
                                ) : (
                                    <p className="text-base font-semibold text-slate-800 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">{patient.identityNo}</p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="pat-phone" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Telefon Numarası</label>
                                {isEditing ? (
                                    <FormInput label="" id="pat-phone" type="tel" register={register('phone')} error={errors.phone?.message} />
                                ) : (
                                    <p className="text-base font-semibold text-slate-800 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">{patient.phone}</p>
                                )}
                            </div>

                            <div className="space-y-1 md:col-span-2">
                                <label htmlFor="pat-address" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Açık Adres</label>
                                {isEditing ? (
                                    <div>
                                        <textarea
                                            id="pat-address"
                                            {...register('address')}
                                            className={`w-full bg-white p-3 rounded-xl border text-sm outline-none transition-all focus:ring-2 min-h-[4rem] ${
                                                errors.address ? 'border-red-500 bg-red-50/40' : 'border-slate-200 focus:ring-sky-500'
                                            }`}
                                        />
                                        {errors.address && <p role="alert" className="text-xs text-red-500 mt-1 font-medium">{errors.address.message}</p>}
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-700 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 min-h-[3rem]">{patient.address}</p>
                                )}
                            </div>

                            <div className="space-y-1 md:col-span-2">
                                <label htmlFor="pat-desc" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Özel Açıklama / Notlar</label>
                                {isEditing ? (
                                    <textarea
                                        id="pat-desc"
                                        {...register('description')}
                                        className="w-full bg-white p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500 outline-none min-h-[4rem]"
                                    />
                                ) : (
                                    <p className="text-sm text-slate-700 bg-amber-50/50 p-3.5 rounded-xl border border-amber-100 min-h-[3.5rem]">
                                        {patient.description || <span className="text-slate-400 italic">Bu hasta için herhangi bir not eklenmemiş.</span>}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="pat-risk" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Güvenlik / Risk Durumu</label>
                                {isEditing ? (
                                    <select
                                        id="pat-risk"
                                        {...register('riskLevel')}
                                        className="w-full bg-white p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                                    >
                                        {RISK_LEVEL_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <p className="text-base font-semibold text-slate-800 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                                        {RISK_LEVEL_OPTIONS.find((o) => o.value === (patient.riskLevel ?? 'SAFE'))?.label}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="pat-risknote" className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Risk Notu</label>
                                {isEditing ? (
                                    <div>
                                        <textarea
                                            id="pat-risknote"
                                            {...register('riskNote')}
                                            maxLength={500}
                                            className="w-full bg-white p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500 outline-none min-h-[3.5rem]"
                                        />
                                        {errors.riskNote && <p role="alert" className="text-xs text-red-500 mt-1 font-medium">{errors.riskNote.message}</p>}
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-700 bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 min-h-[3rem]">
                                        {patient.riskNote || <span className="text-slate-400 italic">Risk notu girilmemiş.</span>}
                                    </p>
                                )}
                            </div>
                        </form>
                    </div>
                )}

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