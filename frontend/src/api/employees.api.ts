/**
 * @file employees.api.ts
 * @description API service calls for employee management, location tracking, and metrics.
 */

import axiosInstance from './axios';
import { z } from 'zod';
import type { CreateEmployeeInput, UpdateEmployeeInput } from '../features/institutions/schemas/employee.schema';

export const employeeSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    role: z.string(),
    email: z.string().optional(),
    phone: z.string().optional(),
    identityNo: z.string().optional(),
    title: z.string().optional(),
    isActive: z.boolean().optional(),
    isOnShift: z.boolean().optional(),
    lastLatitude: z.number().optional(),
    lastLongitude: z.number().optional(),
    lastLocationAt: z.string().optional(),
});

export type Employee = z.infer<typeof employeeSchema>;

export const fetchEmployees = async (): Promise<Employee[]> => {
    const response = await axiosInstance.get('/employees');
    return response.data;
};

export const fetchDashboardStats = async () => {
    const response = await axiosInstance.get('/employees/dashboard');
    return response.data;
};

export const createEmployee = async (data: CreateEmployeeInput) => {
    const response = await axiosInstance.post('/employees', data);
    return response.data;
};

export const updateEmployee = async (id: string, data: UpdateEmployeeInput) => {
    const response = await axiosInstance.patch(`/employees/${id}`, data);
    return response.data;
};

export const fetchEmployeeById = async (id: string): Promise<Employee> => {
    const response = await axiosInstance.get(`/employees/${id}`);
    return response.data;
};

export const getEmployeeTasks = async (employeeId: string) => {
    const response = await axiosInstance.get(`/tasks/employee/${employeeId}`);
    return Array.isArray(response.data) ? response.data : (response.data?.data || []);
};