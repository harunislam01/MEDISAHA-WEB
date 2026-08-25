/**
 * @file InstitutionsPage.tsx
 * @description Admin page to list, filter, create, edit, and delete healthcare institutions.
 */

import React, { useState } from 'react';
import { useGetInstitutions, useCreateInstitution, useUpdateInstitution, useDeleteInstitution } from '../../hooks/useInstitutions';
import { InstitutionFormModal } from './InstitutionsFormModal';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormInput } from '../../components/FormInput';
import { DataTable } from '../../components/DataTable';
import type { Column } from '../../components/DataTable';
import { ConfirmationModal } from '../../components/ConfirmationModal';

export const InstitutionSchema = z.object({
    id: z.string(),
    name: z.string(),
    managerName: z.string(),
    phone: z.string(),
    city: z.string(),
    district: z.string(),
    isActive: z.boolean(),
    users: z.array(z.object({ email: z.string() })).optional(),
});

export type Institution = z.infer<typeof InstitutionSchema>;

export const InstitutionsPage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInst, setSelectedInst] = useState<Institution | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [institutionToDelete, setInstitutionToDelete] = useState<string | null>(null);

    const { register, watch } = useForm({ defaultValues: { search: '' } });
    const searchTerm = watch('search');

    const { data: institutions = [], isLoading, error } = useGetInstitutions();
    const createMutation = useCreateInstitution();
    const updateMutation = useUpdateInstitution();
    const deleteMutation = useDeleteInstitution();

    const filteredInstitutions = institutions.filter((inst: Institution) =>
        inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inst.managerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inst.city.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    const columns: Column<Institution>[] = [
        {
            header: 'Kurum Bilgisi',
            cell: (row) => (
                <>
                    <div className="font-semibold text-gray-900">{row.name}</div>
                    <div className="text-xs text-gray-400">Giriş: {row.users?.[0]?.email || 'Tanımlanmamış'}</div>
                </>
            ),
        },
        {
            header: 'Yetkili / Telefon',
            cell: (row) => (
                <>
                    <div className="font-medium text-gray-800">{row.managerName}</div>
                    <div className="text-xs text-gray-500">{row.phone}</div>
                </>
            ),
        },
        {
            header: 'Lokasyon',
            cell: (row) => (
                <>
                    <div>{row.city}</div>
                    <div className="text-xs text-gray-400">{row.district}</div>
                </>
            ),
        },
        {
            header: 'Durum',
            cell: (row) => (
                <button
                    onClick={() => updateMutation.mutate({ id: row.id, data: { isActive: !row.isActive } })}
                    disabled={updateMutation.isPending}
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                        row.isActive ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-700 hover:bg-red-100'
                    }`}
                >
                    {updateMutation.isPending ? 'İşleniyor...' : (row.isActive ? 'Aktif' : 'Pasif')}
                </button>
            ),
        },
        {
            header: 'İşlemler',
            className: 'text-right space-x-2',
            cell: (row) => (
                <>
                    <button
                        onClick={() => { setSelectedInst(row); setIsModalOpen(true); }}
                        className="px-3 py-1.5 text-xs font-semibold text-sky-600 hover:bg-sky-50 rounded-lg transition-colors cursor-pointer"
                    >
                        Düzenle
                    </button>
                    <button
                        onClick={() => {
                            setInstitutionToDelete(row.id);
                            setIsDeleteModalOpen(true);
                        }}
                        disabled={deleteMutation.isPending}
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                        Sil
                    </button>
                </>
            ),
        },
    ];

    if (isLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <span className="h-8 w-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></span>
                <p className="text-gray-500 font-medium ml-3">Kurumlar yükleniyor...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-[50vh] items-center justify-center p-4">
                <p className="text-red-500 font-medium bg-red-50 p-4 rounded-xl border border-red-200">
                    Hata: {(error as Error).message}
                </p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6 font-sans">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Kurum Yönetimi</h2>
                    <p className="text-sm text-gray-500">Sistemde aktif veya pasif durumdaki tüm sağlık kurumlarını yönetin.</p>
                </div>
                <button
                    onClick={() => { setSelectedInst(null); setIsModalOpen(true); }}
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 rounded-xl hover:bg-sky-700 shadow-md focus:ring-2 focus:ring-sky-200 cursor-pointer transition-colors"
                >
                    + Yeni Kurum Ekle
                </button>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs">
                <div className="w-full max-w-md">
                    <FormInput label="" type="text" placeholder="Kurum adı, yetkili veya il/ilçe ile ara..." register={register('search')} />
                </div>
            </div>

            <DataTable
                columns={columns}
                data={filteredInstitutions}
                isLoading={false}
                emptyMessage={searchTerm ? 'Arama kriterine uygun kurum bulunamadı.' : 'Henüz kayıtlı bir kurum bulunmuyor.'}
            />

            <InstitutionFormModal
                isOpen={isModalOpen}
                onClose={() => { setIsModalOpen(false); setSelectedInst(null); }}
                onSubmit={(formData) => {
                    if (selectedInst) {
                        updateMutation.mutate(
                            { id: selectedInst.id, data: formData },
                            { onSuccess: () => { setIsModalOpen(false); setSelectedInst(null); } },
                        );
                    } else {
                        createMutation.mutate(formData, { onSuccess: () => setIsModalOpen(false) });
                    }
                }}
                initialData={selectedInst}
            />

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setInstitutionToDelete(null);
                }}
                onConfirm={() => {
                    if (institutionToDelete) {
                        deleteMutation.mutate(institutionToDelete, {
                            onSuccess: () => {
                                setIsDeleteModalOpen(false);
                                setInstitutionToDelete(null);
                            },
                            onError: () => {
                                setIsDeleteModalOpen(false);
                                setInstitutionToDelete(null);
                            },
                        });
                    }
                }}
                isLoading={deleteMutation.isPending}
                title="Kurumu Sil"
                message="Bu kurumu silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
                confirmText="Evet, Sil"
                cancelText="Vazgeç"
                confirmVariant="danger"
            />
        </div>
    );
};