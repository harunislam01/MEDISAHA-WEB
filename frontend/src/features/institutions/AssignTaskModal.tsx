/**
 * @file AssignTaskModal.tsx
 * @description Modal dialog for selecting an employee and assigning them to a pending task.
 */

import React, { useState } from 'react';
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 font-sans">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900">Çalışana Görev Ata</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 font-bold text-xl cursor-pointer"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">
                            Çalışan Seçin
                        </label>
                        {isEmployeesLoading ? (
                            <p className="text-sm text-gray-400">Çalışan listesi yükleniyor...</p>
                        ) : (
                            <select
                                value={selectedEmployeeId}
                                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                                required
                                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-sky-500 outline-none bg-white"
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

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isAssigning}
                            className="px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer"
                        >
                            İptal
                        </button>
                        <button
                            type="submit"
                            disabled={!selectedEmployeeId || isAssigning}
                            className="px-4 py-2 text-sm text-white bg-sky-600 rounded-lg hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
                        >
                            {isAssigning ? 'Atanıyor...' : 'Görevi Ata'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};