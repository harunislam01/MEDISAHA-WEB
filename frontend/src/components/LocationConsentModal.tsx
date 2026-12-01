/**
 * @file LocationConsentModal.tsx
 * @description KVKK kapsamında, mesai sırasında konum paylaşımı için çalışandan açık onay alan pencere.
 */

import React, { useEffect } from 'react';
import { LOCATION_TRACK_INTERVAL_MS } from '../constants/app.constants';

interface Props {
    isOpen: boolean;
    onAccept: () => void;
    onDecline: () => void;
}

export const LocationConsentModal: React.FC<Props> = ({ isOpen, onAccept, onDecline }) => {
    useEffect(() => {
        if (!isOpen) return;
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onDecline();
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onDecline]);

    if (!isOpen) return null;

    const intervalMinutes = Math.round(LOCATION_TRACK_INTERVAL_MS / 60000);

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-consent-title"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
            <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl" aria-hidden="true">📍</span>
                    <h3 id="location-consent-title" className="text-lg font-extrabold text-slate-900">
                        Konum Paylaşım Onayı
                    </h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-2">
                    Mesai süresince konumunuz kurumunuzla paylaşılacaktır. Bu bilgi yalnızca operasyonel
                    amaçlarla kullanılır ve KVKK kapsamında saklanır.
                </p>
                <ul className="text-xs text-slate-500 leading-relaxed mb-3 list-disc pl-5 space-y-1">
                    <li>Mesaiye başladığınızda yaklaşık {intervalMinutes} dakikada bir konumunuz güncellenir.</li>
                    <li>Mesaiyi bitirdiğinizde konum paylaşımı durur; son konumunuz sistemde saklanır.</li>
                </ul>
                <p className="text-xs text-slate-400 mb-6">
                    Aydınlatma metni için kurumunuzla iletişime geçebilirsiniz.
                </p>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onDecline}
                        className="flex-1 py-3 rounded-2xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
                    >
                        Reddet
                    </button>
                    <button
                        type="button"
                        onClick={onAccept}
                        className="flex-1 py-3 rounded-2xl bg-sky-600 text-white font-bold text-sm hover:bg-sky-700 cursor-pointer"
                    >
                        Onaylıyorum
                    </button>
                </div>
            </div>
        </div>
    );
};
