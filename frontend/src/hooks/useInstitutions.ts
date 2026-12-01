/**
 * @file useInstitutions.ts
 * @description React Query hooks for fetching, creating, updating, and deleting institutions.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../api/axios';
import type { CreateInstitutionInput, UpdateInstitutionInput } from '../features/institutions/schemas/institutions.schema';

export const useGetInstitutions = () => {
    return useQuery({
        queryKey: ['institutions'],
        queryFn: async () => {
            const response = await axiosInstance.get('/institutions');
            return response.data;
        },
    });
};

export const useCreateInstitution = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateInstitutionInput) => {
            const response = await axiosInstance.post('/institutions', data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['institutions'] });
        },
    });
};

export const useUpdateInstitution = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: UpdateInstitutionInput }) => {
            const response = await axiosInstance.patch(`/institutions/${id}`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['institutions'] });
        },
    });
};

// YENİ: LİSANS SİSTEMİ
export interface RenewLicenseInput {
    months: number;
    amountPaid: number;
    note?: string;
}

export const useRenewLicense = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: RenewLicenseInput }) => {
            const response = await axiosInstance.patch(`/institutions/${id}/license/renew`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['institutions'] });
        },
    });
};

export const useDeleteInstitution = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            const response = await axiosInstance.delete(`/institutions/${id}`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['institutions'] });
        },
    });
};