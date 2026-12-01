/**
 * @file PatientsPage.tsx
 * @description Institution view for managing patient records, searching, and creating new patients with a11y dialog support.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../Sidebar';
import { fetchPatients, createPatient, updatePatient } from '../../api/patients';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '../../components/FormInput';
import { DataTable, type Column } from '../../components/DataTable';
import toast from 'react-hot-toast';
import { RISK_LEVEL_OPTIONS } from '../../constants/app.constants';

export const PatientSchema = z.object({
    id: z.string(),
    identityNo: z.string(),
    name: z.string(),
    phone: z.string(),
    createdAt: z.string(),
    isActive: z.boolean(),
    riskLevel: z.string().optional(),
});
type Patient = z.infer<typeof PatientSchema>;

const PatientFormSchema = z.object({
    identityNo: z.string().length(11, 'T.C. Kimlik No 11 haneli olmalıdır.'),
    name: z.string().min(2, 'Ad soyad zorunludur.'),
    phone: z.string().min(10, 'Geçerli bir telefon girin.'),
    address: z.string().min(5, 'Adres zorunludur.'),
    description: z.string().optional(),
    riskLevel: z.enum(['SAFE', 'CAUTION', 'HIGH_RISK']),
    riskNote: z.string().max(500, 'Risk notu en fazla 500 karakter olabilir.').optional(),
});
type PatientFormData = z.infer<typeof PatientFormSchema>;

export const PatientsPage: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { register: registerSearch, watch } = useForm({ defaultValues: { search: '' } });
    const searchTerm = watch('search');

    const { register, handleSubmit, reset, formState: { errors } } = useForm<PatientFormData>({
        resolver: zodResolver(PatientFormSchema),
        defaultValues: { name: '', identityNo: '', phone: '', address: '', description: '', riskLevel: 'SAFE', riskNote: '' },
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

    const { data: patients = [], isLoading } = useQuery({
        queryKey: ['patients', searchTerm],
        queryFn: () => fetchPatients(searchTerm),
    });

    const createPatientMutation = useMutation({
        mutationFn: (data: PatientFormData) => createPatient(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['patients'] });
            setIsModalOpen(false);
            reset();
            toast.success('Hasta başarıyla kaydedildi!');
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Hasta kaydı oluşturulurken hata oluştu.'),
    });

    const toggleActiveMutation = useMutation({
        mutationFn: ({ id, currentStatus }: { id: string; currentStatus: boolean }) => updatePatient(id, { isActive: !currentStatus }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients'] }),
        onError: () => toast.error('İşlem başarısız.'),
    });

    const columns: Column<Patient>[] = [
        { header: 'T.C. Kimlik No', cell: (row) => <span className="font-semibold text-slate-900">{row.identityNo}</span> },
        { header: 'Hasta Adı', cell: (row) => <span className="font-medium text-slate-800">{row.name}</span> },
        { header: 'Telefon', cell: (row) => <span className="text-slate-500 text-sm">{row.phone}</span> },
        {
            header: 'Risk',
            cell: (row) => {
                const opt = RISK_LEVEL_OPTIONS.find((o) => o.value === row.riskLevel);
                if (!opt || opt.value === 'SAFE') return <span className="text-slate-300 text-xs">-</span>;
                return (
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${opt.badge}`}>
                        {opt.value === 'HIGH_RISK' ? '⚠️ ' : '⚡ '}{opt.label}
                    </span>
                );
            },
        },
        { header: 'Kayıt Tarihi', cell: (row) => <span className="text-slate-400 text-xs">{new Date(row.createdAt).toLocaleDateString('tr-TR')}</span> },
        {
            header: 'Durum',
            cell: (row) => (
                <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); toggleActiveMutation.mutate({ id: row.id, currentStatus: row.isActive }); }}
                    disabled={toggleActiveMutation.isPending}
                    aria-label={`Hasta durumunu ${row.isActive ? 'pasif' : 'aktif'} yap`}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold cursor-pointer active:scale-95 transition-all duration-150 disabled:opacity-50 ${
                        row.isActive ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200/50' : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/50'
                    }`}
                >
                    {toggleActiveMutation.isPending ? '...' : (row.isActive ? 'Aktif' : 'Pasif')}
                </button>
            ),
        },
    ];

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-900">Hasta Yönetimi</h2>
                        <p className="text-sm text-slate-500 mt-1">Kurumunuza bağlı hastaları listeleyin ve yeni hasta kaydı oluşturun.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsModalOpen(true)}
                        aria-label="Yeni Hasta Ekle"
                        className="px-5 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-2xl hover:bg-sky-700 active:scale-95 shadow-md shadow-sky-600/20 cursor-pointer transition-all duration-150 hover:scale-[1.02]"
                    >
                        + Yeni Hasta Ekle
                    </button>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
                    <div className="w-full max-w-md">
                        <FormInput label="" type="text" placeholder="İsim veya T.C. Kimlik No ile ara..." register={registerSearch('search')} />
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={patients}
                    isLoading={isLoading}
                    emptyMessage="Aramanıza uygun hasta bulunamadı."
                    onRowClick={(row) => navigate(`/institution-panel/patients/${row.id}`)}
                    ariaLabel="Hasta listesi tablosu"
                />

                {isModalOpen && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="new-patient-title"
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
                    >
                        <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl transition-all duration-200">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                                <h3 id="new-patient-title" className="text-lg font-bold text-slate-900">Yeni Hasta Ekle</h3>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    aria-label="Pencereyi kapat"
                                    className="text-slate-400 hover:text-slate-600 text-2xl font-bold cursor-pointer"
                                >
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={handleSubmit((data) => createPatientMutation.mutate(data))} className="space-y-4">
                                <FormInput label="T.C. Kimlik No" type="text" placeholder="11 haneli T.C. no" register={register('identityNo')} error={errors.identityNo?.message} />
                                <FormInput label="Hasta Adı Soyadı" type="text" placeholder="Örn: Ayşe Demir" register={register('name')} error={errors.name?.message} />
                                <FormInput label="Telefon Numarası" type="tel" placeholder="05xxxxxxxxx" register={register('phone')} error={errors.phone?.message} />

                                <div>
                                    <label htmlFor="patient-addr-input" className="block text-sm font-semibold text-slate-700 mb-1.5">Açık Adres</label>
                                    <textarea
                                        id="patient-addr-input"
                                        placeholder="Hastanın ikamet adresi..."
                                        {...register('address')}
                                        className={`w-full border p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none transition-all duration-150 ${
                                            errors.address ? 'border-red-500 bg-red-50/40' : 'border-slate-200 bg-white'
                                        }`}
                                        rows={2}
                                    />
                                    {errors.address && <p role="alert" className="text-xs text-red-500 mt-1 font-medium">{errors.address.message}</p>}
                                </div>

                                <div>
                                    <label htmlFor="patient-desc-input" className="block text-sm font-semibold text-slate-700 mb-1.5">Açıklama (Opsiyonel)</label>
                                    <textarea
                                        id="patient-desc-input"
                                        placeholder="Medikal notlar, alerjiler vb..."
                                        {...register('description')}
                                        className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none bg-white transition-all duration-150"
                                        rows={2}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="patient-risk-select" className="block text-sm font-semibold text-slate-700 mb-1.5">Güvenlik / Risk Durumu</label>
                                    <select
                                        id="patient-risk-select"
                                        {...register('riskLevel')}
                                        className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white transition-all duration-150"
                                    >
                                        {RISK_LEVEL_OPTIONS.map((opt) => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="patient-risknote-input" className="block text-sm font-semibold text-slate-700 mb-1.5">Risk Notu (Opsiyonel)</label>
                                    <textarea
                                        id="patient-risknote-input"
                                        placeholder="Personelin bilmesi gereken güvenlik uyarısı..."
                                        {...register('riskNote')}
                                        className="w-full border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none bg-white transition-all duration-150"
                                        rows={2}
                                        maxLength={500}
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        aria-label="İptal"
                                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 active:scale-95 cursor-pointer transition-all duration-150"
                                    >
                                        İptal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={createPatientMutation.isPending}
                                        aria-label="Hastayı Kaydet"
                                        className="px-5 py-2 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 active:scale-95 disabled:opacity-50 cursor-pointer shadow-md shadow-sky-600/20 transition-all duration-150"
                                    >
                                        {createPatientMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};