/**
 * @file AssignTaskModal.tsx
 * @description Accessible modal dialog for selecting an employee and assigning them to a pending task.
 */

import React, { useState, useEffect } from 'react';
import { useGetEmployees } from '../../hooks/useEmployees';
import { useAssignTask } from '../../hooks/useTasks';
import toast from 'react-hot-toast';

type AssignTaskModalProps = {
    taskId: string;
    isOpen: boolean;
    onClose: () => void;
};

export const AssignTaskModal: React.FC<AssignTaskModalProps> = ({
    taskId,
    isOpen,
    onClose,
}) => {
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');

    const { data: employees = [], isLoading: isEmployeesLoading } = useGetEmployees();
    const { mutate: assignTask, isPending: isAssigning } = useAssignTask();

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isAssigning) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, isAssigning, onClose]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedEmployeeId) return;

        assignTask(
            { taskId, employeeId: selectedEmployeeId },
            {
                onSuccess: () => {
                    setSelectedEmployeeId('');
                    onClose();
                    toast.success('Görev başarıyla çalışana atandı!');
                },
                onError: (err: any) => {
                    toast.error(err.response?.data?.message || 'Atama yapılırken bir hata oluştu.');
                },
            },
        );
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-task-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs font-sans"
        >
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl transition-all duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 id="assign-task-modal-title" className="text-lg font-bold text-slate-900">Çalışana Görev Ata</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Pencereyi kapat"
                        className="text-slate-400 hover:text-slate-600 font-bold text-xl cursor-pointer p-1"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <label htmlFor="assignee-select" className="block text-sm font-semibold text-slate-700 mb-1.5">
                            Çalışan Seçin
                        </label>
                        {isEmployeesLoading ? (
                            <div className="h-11 bg-slate-100 rounded-xl animate-pulse" />
                        ) : (
                            <select
                                id="assignee-select"
                                value={selectedEmployeeId}
                                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                                required
                                className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white transition-all"
                            >
                                <option value=""> Lütfen bir çalışan seçin </option>
                                {(employees as any[]).map((emp) => {
                                    const displayName = emp.name || emp.email || 'İsimsiz Çalışan';
                                    return (
                                        <option key={emp.id} value={emp.id}>
                                            {displayName} {emp.role ? `(${emp.role})` : ''}
                                        </option>
                                    );
                                })}
                            </select>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isAssigning}
                            aria-label="İptal"
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 active:scale-95 cursor-pointer transition-all duration-150"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={!selectedEmployeeId || isAssigning}
                            aria-label="Görevi Ata"
                            className="px-5 py-2 text-sm font-bold text-white bg-sky-600 rounded-xl hover:bg-sky-700 active:scale-95 disabled:opacity-50 cursor-pointer shadow-md shadow-sky-600/20 transition-all duration-150"
                        >
                            {isAssigning ? 'Atanıyor...' : 'Görevi Ata'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};