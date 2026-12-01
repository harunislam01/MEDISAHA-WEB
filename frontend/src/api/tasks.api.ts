/**
 * @file tasks.api.ts
 * @description API service calls for task creation, employee assignments, and status updates.
 */

import axiosInstance from './axios';

export interface CreateTaskPayload {
    patientId: string;
    date: string;
    time: string;
    description?: string;
    serviceType?: string;
}

export const fetchTasks = async () => {
    const response = await axiosInstance.get('/tasks');
    return response.data;
};

export const createTask = async (data: CreateTaskPayload) => {
    const response = await axiosInstance.post('/tasks', data);
    return response.data;
};

export const assignTask = async (taskId: string, employeeId: string) => {
    const response = await axiosInstance.patch(`/tasks/${taskId}/assign`, { employeeId });
    return response.data;
};

export const fetchMyTasks = async () => {
    const response = await axiosInstance.get('/tasks/my-tasks');
    return response.data;
};

export const updateTaskStatusApi = async (taskId: string, status: string) => {
    const response = await axiosInstance.patch(`/tasks/${taskId}/status`, { status });
    return response.data;
};