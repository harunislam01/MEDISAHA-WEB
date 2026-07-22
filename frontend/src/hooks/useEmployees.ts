import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    fetchEmployees,
    fetchDashboardStats,
    createEmployee,
    updateEmployee
} from "../api/employees.api";
import type { CreateEmployeeInput, UpdateEmployeeInput } from "../features/institutions/schemas/employee.schema";

// 1. Dashboard İstatistiklerini Getir
export const useGetDashboardStats = () => {
    return useQuery({
        queryKey: ['dashboardStats'],
        queryFn: fetchDashboardStats,
    });
};

// 2. Kurumun Kendi Çalışanlarını Listele
export const useGetEmployees = () => {
    return useQuery({
        queryKey: ['employees'],
        queryFn: fetchEmployees,
    });
};

// 3. Yeni Çalışan Ekle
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

// 4. Çalışan Bilgilerini Güncelle (veya Soft Delete)
export const useUpdateEmployee = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateEmployeeInput }) => updateEmployee(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['employees'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
};