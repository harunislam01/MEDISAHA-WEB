/**
 * @file DataTable.tsx
 * @description Accessible and responsive data table component with skeleton loading, empty state fallback, and keyboard navigation.
 */

import React, { memo, useCallback } from 'react';
import type { KeyboardEvent } from 'react';
import { TableSkeleton } from './Skeleton';
import { EmptyState } from './EmptyState';

export interface Column<T> {
    header: string;
    cell: (row: T) => React.ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    isLoading: boolean;
    emptyMessage?: string;
    onRowClick?: (row: T) => void;
    ariaLabel?: string;
}

const TableRowComponent = <T extends { id: string | number }>({
    row,
    columns,
    onRowClick,
}: {
    row: T;
    columns: Column<T>[];
    onRowClick?: (row: T) => void;
}) => {
    const handleKeyDown = useCallback(
        (e: KeyboardEvent<HTMLTableRowElement>) => {
            if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onRowClick(row);
            }
        },
        [onRowClick, row],
    );

    return (
        <tr
            key={row.id}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            onKeyDown={onRowClick ? handleKeyDown : undefined}
            role={onRowClick ? 'button' : undefined}
            tabIndex={onRowClick ? 0 : undefined}
            aria-label={onRowClick ? 'Select row record' : undefined}
            className={`hover:bg-slate-50/80 transition-colors duration-150 ${
                onRowClick ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-inset' : ''
            }`}
        >
            {columns.map((col, index) => (
                <td key={index} className={`p-4 ${col.className || ''}`}>
                    {col.cell(row)}
                </td>
            ))}
        </tr>
    );
};

TableRowComponent.displayName = 'TableRow';

const TableRow = memo(TableRowComponent) as typeof TableRowComponent;

export const DataTable = <T extends { id: string | number }>({
    columns,
    data,
    isLoading,
    emptyMessage = 'Kayıt bulunamadı.',
    onRowClick,
    ariaLabel = 'Data table',
}: DataTableProps<T>) => {
    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-6">
                <TableSkeleton rows={5} columns={columns.length} />
            </div>
        );
    }

    if (data.length === 0) {
        return <EmptyState description={emptyMessage} icon="search" />;
    }

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse min-w-[600px]" aria-label={ariaLabel}>
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            {columns.map((col, index) => (
                                <th key={index} scope="col" className={`p-4 ${col.className || ''}`}>
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                        {data.map((row) => (
                            <TableRow
                                key={row.id}
                                row={row}
                                columns={columns}
                                onRowClick={onRowClick}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

DataTable.displayName = 'DataTable';