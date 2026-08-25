/**
 * @file DataTable.tsx
 * @description Accessible and reusable data table component with loading, empty states, and row selection.
 */

import React, { memo, useCallback } from 'react';
import type { KeyboardEvent } from 'react';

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
            className={`hover:bg-gray-50/50 transition-colors ${onRowClick
                ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-inset'
                : ''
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
}: DataTableProps<T>) => {
    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-8 flex justify-center items-center">
                <div className="flex flex-col items-center gap-3">
                    <span className="h-8 w-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></span>
                    <p className="text-gray-500 font-medium">Veriler yükleniyor...</p>
                </div>
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-12 text-center">
                <div className="flex flex-col items-center gap-3">
                    <svg
                        className="w-16 h-16 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                    </svg>
                    <p className="text-gray-400 font-medium">{emptyMessage}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            {columns.map((col, index) => (
                                <th key={index} className={`p-4 ${col.className || ''}`}>
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm text-gray-700">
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