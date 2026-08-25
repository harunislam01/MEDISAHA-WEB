/**
 * @file useTasks.ts
 * @description React Query hooks for fetching task lists, creating tasks, assigning staff, and updating statuses.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
    fetchTasks,
    createTask,
    assignTask,
    fetchMyTasks,
    updateTaskStatusApi,
    type CreateTaskPayload,
} from '../api/tasks.api';

export const useGetTasks = () => {
    return useQuery({
        queryKey: ['tasks'],
        queryFn: fetchTasks,
    });
};

export const useCreateTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateTaskPayload) => createTask(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};

export const useAssignTask = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ taskId, employeeId }: { taskId: string; employeeId: string }) =>
            assignTask(taskId, employeeId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks'] });
        },
    });
};

export const useGetMyTasks = () => {
    return useQuery({
        queryKey: ['myTasks'],
        queryFn: fetchMyTasks,
    });
};

export const useUpdateTaskStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ taskId, status }: { taskId: string; status: string }) =>
            updateTaskStatusApi(taskId, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['myTasks'] });
        },
    });
};