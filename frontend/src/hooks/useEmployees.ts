/**
 * @file useEmployees.ts
 * @description React Query hooks for fetching employee lists, single profiles, dashboard metrics, and updating employee data.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    fetchEmployees,
    fetchDashboardStats,
    createEmployee,
    updateEmployee,
    fetchEmployeeById,
} from '../api/employees.api';
import type { CreateEmployeeInput, UpdateEmployeeInput } from '../features/institutions/schemas/employee.schema';

export const useGetDashboardStats = () => {
    return useQuery({
        queryKey: ['dashboardStats'],
        queryFn: fetchDashboardStats,
    });
};

export const useGetEmployees = () => {
    return useQuery({
        queryKey: ['employees'],
        queryFn: fetchEmployees,
    });
};

export const useGetEmployee = (id: string | undefined | null) => {
    return useQuery({
        queryKey: ['employee', id],
        queryFn: () => fetchEmployeeById(id!),
        enabled: !!id,
        refetchInterval: 15000,
    });
};

export const useCreateEmployee = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateEmployeeInput) => createEmployee(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employees'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
};

export const useUpdateEmployee = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateEmployeeInput }) => updateEmployee(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['employees'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
            queryClient.invalidateQueries({ queryKey: ['employee', variables.id] });
        },
    });
};