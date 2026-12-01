/**
 * @file InstitutionsPage.tsx
 * @description Admin page to list, filter, create, edit, and delete healthcare institutions with full accessibility.
 */

import React, { useState } from 'react';
import { useGetInstitutions, useCreateInstitution, useUpdateInstitution, useDeleteInstitution, useRenewLicense } from '../../hooks/useInstitutions';
import { InstitutionFormModal } from './InstitutionsFormModal';
import { RenewLicenseModal } from './RenewLicenseModal';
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
    // YENİ: LİSANS SİSTEMİ
    licenseExpiresAt: z.string().nullable().optional(),
    licenseFee: z.number().nullable().optional(),
    users: z.array(z.object({ email: z.string() })).optional(),
});

export type Institution = z.infer<typeof InstitutionSchema>;

export const InstitutionsPage: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedInst, setSelectedInst] = useState<Institution | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [institutionToDelete, setInstitutionToDelete] = useState<string | null>(null);
    // YENİ: LİSANS SİSTEMİ
    const [licenseModalInst, setLicenseModalInst] = useState<Institution | null>(null);

    const { register, watch } = useForm({ defaultValues: { search: '' } });
    const searchTerm = watch('search');

    const { data: institutions = [], isLoading, error } = useGetInstitutions();
    const createMutation = useCreateInstitution();
    const updateMutation = useUpdateInstitution();
    const deleteMutation = useDeleteInstitution();
    const renewLicenseMutation = useRenewLicense();

    const filteredInstitutions = institutions.filter((inst: Institution) =>
        inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inst.managerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inst.city.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    const columns: Column<Institution>[] = [
        {
            header: 'Kurum Bilgisi',
            cell: (row) => (
                <div>
                    <div className="font-semibold text-slate-900">{row.name}</div>
                    <div className="text-xs text-slate-400">Giriş: {row.users?.[0]?.email || 'Tanımlanmamış'}</div>
                </div>
            ),
        },
        {
            header: 'Yetkili / Telefon',
            cell: (row) => (
                <div>
                    <div className="font-medium text-slate-800 text-sm">{row.managerName}</div>
                    <div className="text-xs text-slate-400">{row.phone}</div>
                </div>
            ),
        },
        {
            header: 'Lokasyon',
            cell: (row) => (
                <div>
                    <div className="text-slate-800 text-sm font-medium">{row.city}</div>
                    <div className="text-xs text-slate-400">{row.district}</div>
                </div>
            ),
        },
        {
            header: 'Durum',
            cell: (row) => (
                <button
                    type="button"
                    onClick={() => updateMutation.mutate({ id: row.id, data: { isActive: !row.isActive } })}
                    disabled={updateMutation.isPending}
                    aria-label={`Kurum durumunu ${row.isActive ? 'pasif' : 'aktif'} yap`}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer active:scale-95 disabled:opacity-50 ${
                        row.isActive ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200/50' : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200/50'
                    }`}
                >
                    {updateMutation.isPending ? 'İşleniyor...' : (row.isActive ? 'Aktif' : 'Pasif')}
                </button>
            ),
        },
        {
            // YENİ: LİSANS SİSTEMİ — kurumun lisans bitiş tarihini ve durumunu gösterir.
            header: 'Lisans',
            cell: (row) => {
                if (!row.licenseExpiresAt) {
                    return <span className="text-xs text-slate-400 italic">Süresiz</span>;
                }
                const expiresAt = new Date(row.licenseExpiresAt);
                const isExpired = expiresAt < new Date();
                const formatted = expiresAt.toLocaleDateString('tr-TR');
                return (
                    <div>
                        <div className={`text-sm font-medium ${isExpired ? 'text-red-600' : 'text-slate-800'}`}>
                            {formatted}
                        </div>
                        {isExpired && <div className="text-xs text-red-500 font-semibold">Süresi Doldu</div>}
                    </div>
                );
            },
        },
        {
            header: 'İşlemler',
            className: 'text-right space-x-2',
            cell: (row) => (
                <>
                    <button
                        type="button"
                        onClick={() => setLicenseModalInst(row)}
                        aria-label={`${row.name} lisansını yenile`}
                        className="px-3.5 py-1.5 text-xs font-bold text-emerald-600 hover:bg-emerald-50 active:scale-95 rounded-xl transition-all duration-150 cursor-pointer"
                    >
                        Lisans Yenile
                    </button>
                    <button
                        type="button"
                        onClick={() => { setSelectedInst(row); setIsModalOpen(true); }}
                        aria-label={`${row.name} bilgilerini düzenle`}
                        className="px-3.5 py-1.5 text-xs font-bold text-sky-600 hover:bg-sky-50 active:scale-95 rounded-xl transition-all duration-150 cursor-pointer"
                    >
                        Düzenle
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setInstitutionToDelete(row.id);
                            setIsDeleteModalOpen(true);
                        }}
                        disabled={deleteMutation.isPending}
                        aria-label={`${row.name} kurumunu sil`}
                        className="px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 active:scale-95 rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50"
                    >
                        Sil
                    </button>
                </>
            ),
        },
    ];

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-sans">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-slate-900">Kurum Yönetimi</h2>
                    <p className="text-sm text-slate-500 mt-1">Sistemde aktif veya pasif durumdaki tüm sağlık kurumlarını yönetin.</p>
                </div>
                <button
                    type="button"
                    onClick={() => { setSelectedInst(null); setIsModalOpen(true); }}
                    aria-label="Yeni Kurum Ekle"
                    className="px-5 py-2.5 text-sm font-bold text-white bg-sky-600 rounded-2xl hover:bg-sky-700 active:scale-95 shadow-md shadow-sky-600/20 cursor-pointer transition-all duration-150 hover:scale-[1.02]"
                >
                    + Yeni Kurum Ekle
                </button>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
                <div className="w-full max-w-md">
                    <FormInput label="" type="text" placeholder="Kurum adı, yetkili veya il/ilçe ile ara..." register={register('search')} />
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium" role="alert">
                    Hata: {(error as Error).message}
                </div>
            )}

            <DataTable
                columns={columns}
                data={filteredInstitutions}
                isLoading={isLoading}
                emptyMessage={searchTerm ? 'Arama kriterine uygun kurum bulunamadı.' : 'Henüz kayıtlı bir kurum bulunmuyor.'}
                ariaLabel="Kayıtlı kurumlar tablosu"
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

            <RenewLicenseModal
                isOpen={!!licenseModalInst}
                onClose={() => setLicenseModalInst(null)}
                institutionName={licenseModalInst?.name}
                defaultFee={licenseModalInst?.licenseFee}
                isLoading={renewLicenseMutation.isPending}
                onSubmit={(data) => {
                    if (!licenseModalInst) return;
                    renewLicenseMutation.mutate(
                        { id: licenseModalInst.id, data },
                        { onSuccess: () => setLicenseModalInst(null) },
                    );
                }}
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