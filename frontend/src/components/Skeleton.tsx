/**
 * @file Skeleton.tsx
 * @description Accessible skeleton loading placeholders with smooth shimmer pulse animations.
 */

import React from 'react';

export const Skeleton: React.FC<{ className?: string; ariaLabel?: string }> = ({
    className = 'h-4 w-full bg-slate-200',
    ariaLabel = 'Loading content...',
}) => {
    return (
        <div
            role="status"
            aria-label={ariaLabel}
            className={`animate-pulse rounded-lg bg-slate-200/80 ${className}`}
        >
            <span className="sr-only">{ariaLabel}</span>
        </div>
    );
};

export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ rows = 5, columns = 4 }) => {
    return (
        <div role="status" aria-label="Loading table data..." className="w-full animate-pulse space-y-4">
            <div className="h-10 bg-slate-100 rounded-xl w-full" />
            {Array.from({ length: rows }).map((_, idx) => (
                <div key={idx} className="flex gap-4 items-center py-3 border-b border-slate-100">
                    {Array.from({ length: columns }).map((_, colIdx) => (
                        <div
                            key={colIdx}
                            className="h-6 bg-slate-200/70 rounded-lg flex-1"
                        />
                    ))}
                </div>
            ))}
            <span className="sr-only">Loading table records...</span>
        </div>
    );
};

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="status" aria-label="Loading cards...">
            {Array.from({ length: count }).map((_, idx) => (
                <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs animate-pulse space-y-4">
                    <div className="flex justify-between items-center">
                        <div className="h-4 w-24 bg-slate-200 rounded" />
                        <div className="h-6 w-16 bg-slate-200 rounded-full" />
                    </div>
                    <div className="h-7 w-3/4 bg-slate-200 rounded" />
                    <div className="space-y-2 pt-2">
                        <div className="h-3 w-full bg-slate-100 rounded" />
                        <div className="h-3 w-5/6 bg-slate-100 rounded" />
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex gap-2">
                        <div className="h-9 bg-slate-200 rounded-xl flex-1" />
                        <div className="h-9 bg-slate-200 rounded-xl flex-1" />
                    </div>
                </div>
            ))}
            <span className="sr-only">Loading card elements...</span>
        </div>
    );
};

export const StatCardSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" role="status" aria-label="Loading statistics...">
            {Array.from({ length: count }).map((_, idx) => (
                <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs animate-pulse space-y-3">
                    <div className="h-3 w-28 bg-slate-200 rounded" />
                    <div className="h-8 w-16 bg-slate-200 rounded" />
                </div>
            ))}
            <span className="sr-only">Loading dashboard metrics...</span>
        </div>
    );
};

export const FormSkeleton: React.FC = () => {
    return (
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xs animate-pulse space-y-6 max-w-4xl" role="status" aria-label="Loading profile form...">
            <div className="h-12 bg-slate-100 rounded-xl w-full" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="h-12 bg-slate-100 rounded-xl" />
                <div className="h-12 bg-slate-100 rounded-xl" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="h-12 bg-slate-100 rounded-xl" />
                <div className="h-12 bg-slate-100 rounded-xl" />
            </div>
            <div className="h-12 bg-slate-100 rounded-xl w-full" />
            <div className="h-11 w-44 bg-slate-200 rounded-xl" />
            <span className="sr-only">Loading form fields...</span>
        </div>
    );
};
