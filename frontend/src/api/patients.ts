/**
 * @file patients.ts
 * @description API service calls for patient CRUD operations.
 */

import axiosInstance from './axios';
import { z } from 'zod';

export const patient = z.object({
    id: z.string(),
    name: z.string(),
    identityNo: z.string(),
    phone: z.string(),
    address: z.string(),
    description: z.string().optional(),
    isActive: z.boolean(),
    createdAt: z.string(),
});

export type Patient = z.infer<typeof patient>;

export const fetchPatients = async (search?: string): Promise<Patient[]> => {
    const response = await axiosInstance.get('/patients', {
        params: { search },
    });
    return response.data;
};

export const createPatient = async (data: Omit<Patient, 'id' | 'isActive' | 'createdAt'>): Promise<Patient> => {
    const response = await axiosInstance.post('/patients', data);
    return response.data;
};

export const getPatientById = async (id: string): Promise<Patient> => {
    const response = await axiosInstance.get(`/patients/${id}`);
    return response.data;
};

export const updatePatient = async (id: string, data: Partial<Patient>): Promise<Patient> => {
    const response = await axiosInstance.patch(`/patients/${id}`, data);
    return response.data;
};

export const deletePatient = async (id: string): Promise<void> => {
    await axiosInstance.delete(`/patients/${id}`);
};