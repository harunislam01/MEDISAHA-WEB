import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchTasks, createTask, assignTask, fetchMyTasks, updateTaskStatusApi } from "../api/tasks.api.ts";

export const useGetTasks = () => {
    return useQuery({
        queryKey: ['tasks'],
        queryFn: fetchTasks,
    });
};

export const useCreateTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createTask,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};

export const useAssignTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ taskId, employeeId }: { taskId: string, employeeId: string }) =>
            assignTask(taskId, employeeId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};


// YENİ HOOK: Kendi görevlerimi çek
export const useGetMyTasks = () => {
    return useQuery({
        queryKey: ['myTasks'],
        queryFn: fetchMyTasks,
    });
};

// YENİ HOOK: Durum güncelle
export const useUpdateTaskStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ taskId, status }: { taskId: string, status: string }) =>
            updateTaskStatusApi(taskId, status),
        onSuccess: () => {
            // Güncelleme başarılı olursa listeyi otomatik yenile
            queryClient.invalidateQueries({ queryKey: ['myTasks'] });
        },
    });
};