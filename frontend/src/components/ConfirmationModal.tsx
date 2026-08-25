/**
 * @file ConfirmationModal.tsx
 * @description Accessible confirmation popup modal for destructive or critical actions.
 */

import React from 'react';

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
    if (!isOpen) return null;

    const confirmButtonClass = confirmVariant === 'danger'
        ? 'bg-red-600 hover:bg-red-700 text-white'
        : 'bg-sky-600 hover:bg-sky-700 text-white';

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm font-sans">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{title}</h3>
                </div>

                <div className="mb-6">
                    <p className="text-gray-600">{message}</p>
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 cursor-pointer transition-colors"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={isLoading}
                        className={`px-4 py-2 text-sm font-medium rounded-lg disabled:opacity-50 cursor-pointer transition-colors ${confirmButtonClass}`}
                    >
                        {isLoading ? 'İşleniyor...' : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};