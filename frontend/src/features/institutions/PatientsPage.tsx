/**
 * @file PatientsPage.tsx
 * @description Institution view for managing patient records, searching, and creating new patients.
 */

import React, { useState } from 'react';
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

export const PatientSchema = z.object({
    id: z.string(),
    identityNo: z.string(),
    name: z.string(),
    phone: z.string(),
    createdAt: z.string(),
    isActive: z.boolean(),
});
type Patient = z.infer<typeof PatientSchema>;

const PatientFormSchema = z.object({
    identityNo: z.string().length(11, 'T.C. Kimlik No 11 haneli olmalıdır.'),
    name: z.string().min(2, 'Ad soyad zorunludur.'),
    phone: z.string().min(10, 'Geçerli bir telefon girin.'),
    address: z.string().min(5, 'Adres zorunludur.'),
    description: z.string().optional(),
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
        defaultValues: { name: '', identityNo: '', phone: '', address: '', description: '' },
    });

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
        { header: 'T.C. Kimlik No', cell: (row) => <span className="font-medium text-gray-900">{row.identityNo}</span> },
        { header: 'Hasta Adı', cell: (row) => row.name },
        { header: 'Telefon', cell: (row) => <span className="text-gray-500">{row.phone}</span> },
        { header: 'Kayıt Tarihi', cell: (row) => new Date(row.createdAt).toLocaleDateString('tr-TR') },
        {
            header: 'Durum',
            cell: (row) => (
                <button
                    onClick={(e) => { e.stopPropagation(); toggleActiveMutation.mutate({ id: row.id, currentStatus: row.isActive }); }}
                    disabled={toggleActiveMutation.isPending}
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-50 ${row.isActive ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-700 hover:bg-red-100'}`}
                >
                    {toggleActiveMutation.isPending ? '...' : (row.isActive ? 'Aktif' : 'Pasif')}
                </button>
            ),
        },
    ];

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar />
            <main className="flex-1 p-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Hasta Yönetimi</h2>
                        <p className="text-sm text-gray-500">Kurumunuza bağlı hastaları listeleyin ve yeni hasta kaydı oluşturun.</p>
                    </div>
                    <button onClick={() => setIsModalOpen(true)} className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 shadow-md cursor-pointer transition-colors">+ Yeni Hasta Ekle</button>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                    <div className="w-full max-w-md">
                        <FormInput label="" type="text" placeholder="İsim veya T.C. Kimlik No ile ara..." register={registerSearch('search')} />
                    </div>
                </div>

                <DataTable columns={columns} data={patients} isLoading={isLoading} emptyMessage="Aramanıza uygun hasta bulunamadı." onRowClick={(row) => navigate(`/institution-panel/patients/${row.id}`)} />

                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
                        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                            <h3 className="text-lg font-bold mb-4">Yeni Hasta Ekle</h3>
                            <form onSubmit={handleSubmit((data) => createPatientMutation.mutate(data))} className="space-y-4">
                                <FormInput label="" type="text" placeholder="T.C. Kimlik No" register={register('identityNo')} error={errors.identityNo?.message} />
                                <FormInput label="" type="text" placeholder="Hasta Adı Soyadı" register={register('name')} error={errors.name?.message} />
                                <FormInput label="" type="tel" placeholder="Telefon Numarası" register={register('phone')} error={errors.phone?.message} />

                                <div>
                                    <textarea placeholder="Adres" {...register('address')} className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none" rows={2} />
                                    {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address.message}</p>}
                                </div>

                                <textarea placeholder="Açıklama (Opsiyonel)" {...register('description')} className="w-full border p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-sky-500 outline-none resize-none" rows={2} />

                                <div className="flex justify-end gap-3 mt-4">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer">İptal</button>
                                    <button type="submit" disabled={createPatientMutation.isPending} className="px-4 py-2 text-sm text-white bg-sky-600 rounded-lg hover:bg-sky-700 cursor-pointer disabled:opacity-50">{createPatientMutation.isPending ? 'Kaydediliyor...' : 'Kaydet'}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};