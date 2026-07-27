import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    fetchEmployees,
    fetchDashboardStats,
    createEmployee,
    updateEmployee,
    fetchEmployeeById // ADIM 2'DE YAZDIĞIMIZ FONKSİYONU BURAYA IMPORT EDİYORUZ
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

// 3. Tekil Çalışan Bilgisi Getir (YENİ EKLENDİ - CANLI VERİ İÇİN)
export const useGetEmployee = (id: string | undefined | null) => {
    return useQuery({
        queryKey: ['employee', id],
        queryFn: () => fetchEmployeeById(id!),
        enabled: !!id, // Sadece ID varsa isteği atar
        refetchInterval: 15000, // Opsiyonel: Her 15 saniyede bir arka planda sessizce günceller
    });
};

// 4. Yeni Çalışan Ekle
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

// 5. Çalışan Bilgilerini Güncelle
export const useUpdateEmployee = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateEmployeeInput }) => updateEmployee(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['employees'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
            // Çalışan kendi durumunu güncellediğinde tekil sorguyu da yenile
            queryClient.invalidateQueries({ queryKey: ['employee', variables.id] });
        },
    });
};