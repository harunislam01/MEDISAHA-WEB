/**
 * @file RenewLicenseModal.tsx
 * @description YENİ — Admin'in bir kurumun ödemesini aldıktan sonra lisansını manuel olarak
 * yenilediği modal. Gerçek bir ödeme ağ geçidi entegrasyonu olmadığı için (bkz.
 * institutions.controller.ts açıklaması) admin burada ödemenin alındığını onaylar.
 */

import React, { useState } from 'react';
import { useEffect } from 'react';

interface RenewLicenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { months: number; amountPaid: number; note?: string }) => void;
    institutionName?: string;
    defaultFee?: number | null;
    isLoading?: boolean;
}

export const RenewLicenseModal: React.FC<RenewLicenseModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    institutionName,
    defaultFee,
    isLoading = false,
}) => {
    const [months, setMonths] = useState(12);
    const [amountPaid, setAmountPaid] = useState<number>(defaultFee ?? 0);
    const [note, setNote] = useState('');

    useEffect(() => {
        if (isOpen) {
            setMonths(12);
            setAmountPaid(defaultFee ?? 0);
            setNote('');
        }
    }, [isOpen, defaultFee]);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isLoading) onClose();
        };
        if (isOpen) document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, isLoading, onClose]);

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="renew-license-title"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
        >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                <h3 id="renew-license-title" className="text-xl font-bold text-slate-900 mb-1">
                    Lisansı Yenile
                </h3>
                {institutionName && (
                    <p className="text-sm text-slate-500 mb-5">{institutionName} için lisans süresini uzatın.</p>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Eklenecek Süre (ay)</label>
                        <input
                            type="number"
                            min={1}
                            max={60}
                            value={months}
                            onChange={(e) => setMonths(Number(e.target.value))}
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Alınan Ödeme (TL)</label>
                        <input
                            type="number"
                            min={0}
                            value={amountPaid}
                            onChange={(e) => setAmountPaid(Number(e.target.value))}
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Not (opsiyonel)</label>
                        <input
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Örn: Banka havalesi, dekont no: ..."
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 active:scale-95 disabled:opacity-50 cursor-pointer transition-all duration-150"
                    >
                        Vazgeç
                    </button>
                    <button
                        type="button"
                        onClick={() => onSubmit({ months, amountPaid, note: note || undefined })}
                        disabled={isLoading || months < 1}
                        className="px-4 py-2 text-sm font-medium rounded-xl disabled:opacity-50 cursor-pointer transition-all duration-150 bg-sky-600 hover:bg-sky-700 active:scale-95 text-white shadow-sm hover:shadow-sky-600/20"
                    >
                        {isLoading ? 'İşleniyor...' : 'Lisansı Yenile'}
                    </button>
                </div>
            </div>
        </div>
    );
};
