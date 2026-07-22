import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../api/axios";
import { type CreateInstitutionInput, type UpdateInstitutionInput } from "../features/institutions/schemas/institutions.schema";


// Listeleme isteği
export const useGetInstitutions = () => {
    return useQuery({
        queryKey: ['institutions'],
        queryFn: async () => {
            const response = await axiosInstance.get('/institutions');
            return response.data;
        },
    });
};

// Kurum Oluşturma (POST)
export const useCreateInstitution = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (data: CreateInstitutionInput) => {
            const response = await axiosInstance.post('/institutions', data);
            return response.data;
        },
        onSuccess: () => {
            // Başarılı kayıttan sonra listeyi otomatik yenile
            queryClient.invalidateQueries({ queryKey: ['institutions'] });
        },
    });
};

// Kurum Güncelleme (PATCH)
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

// Kurum Silme (DELETE)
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