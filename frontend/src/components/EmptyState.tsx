/**
 * @file EmptyState.tsx
 * @description Accessible empty state placeholder with clean SVG vector illustrations and optional action button.
 */

import React from 'react';

interface EmptyStateProps {
    title?: string;
    description: string;
    actionLabel?: string;
    onAction?: () => void;
    icon?: 'folder' | 'calendar' | 'users' | 'wallet' | 'search';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    title = 'Kayıt Bulunamadı',
    description,
    actionLabel,
    onAction,
    icon = 'folder',
}) => {
    const renderIcon = () => {
        switch (icon) {
            case 'search':
                return (
                    <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                );
            case 'calendar':
                return (
                    <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                );
            case 'users':
                return (
                    <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                );
            case 'wallet':
                return (
                    <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                );
            case 'folder':
            default:
                return (
                    <svg className="w-12 h-12 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                    </svg>
                );
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-10 text-center flex flex-col items-center justify-center space-y-3 my-4">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100/80">
                {renderIcon()}
            </div>
            <h4 className="text-base font-bold text-slate-800">{title}</h4>
            <p className="text-sm text-slate-500 max-w-md">{description}</p>
            {actionLabel && onAction && (
                <button
                    type="button"
                    onClick={onAction}
                    aria-label={actionLabel}
                    className="mt-2 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 rounded-xl transition-all duration-200 cursor-pointer"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};
