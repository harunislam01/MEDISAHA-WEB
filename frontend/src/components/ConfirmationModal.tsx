/**
 * @file ConfirmationModal.tsx
 * @description Accessible confirmation popup modal for destructive or critical actions with dialog ARIA semantics and micro-animations.
 */

import React, { useEffect } from 'react';

type ConfirmationModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: 'danger' | 'primary';
    isLoading?: boolean;
};

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Onayla',
    cancelText = 'İptal',
    confirmVariant = 'danger',
    isLoading = false,
}) => {
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isLoading) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, isLoading, onClose]);

    if (!isOpen) return null;

    const confirmButtonClass = confirmVariant === 'danger'
        ? 'bg-red-600 hover:bg-red-700 active:scale-95 text-white shadow-sm hover:shadow-red-600/20'
        : 'bg-sky-600 hover:bg-sky-700 active:scale-95 text-white shadow-sm hover:shadow-sky-600/20';

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            aria-describedby="confirm-modal-desc"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans transition-opacity duration-200"
        >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl transition-all duration-200 scale-100 opacity-100">
                <div className="mb-4">
                    <h3 id="confirm-modal-title" className="text-xl font-bold text-slate-900">{title}</h3>
                </div>

                <div className="mb-6">
                    <p id="confirm-modal-desc" className="text-sm text-slate-600 leading-relaxed">{message}</p>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        aria-label={cancelText}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 active:scale-95 disabled:opacity-50 cursor-pointer transition-all duration-150"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isLoading}
                        aria-label={confirmText}
                        className={`px-4 py-2 text-sm font-medium rounded-xl disabled:opacity-50 cursor-pointer transition-all duration-150 ${confirmButtonClass}`}
                    >
                        {isLoading ? 'İşleniyor...' : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};