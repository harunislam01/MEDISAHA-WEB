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

// 1. Listeleme ve Arama
export const fetchPatients = async (search?: string): Promise<Patient[]> => {
    const response = await axiosInstance.get('/patients', {
        params: { search },
    });
    return response.data;
};

// 2. Yeni Hasta Ekleme
export const createPatient = async (data: Omit<Patient, 'id' | 'isActive' | 'createdAt'>): Promise<Patient> => {
    const response = await axiosInstance.post('/patients', data);
    return response.data;
};

// 3. Tekil Hasta Getirme
export const getPatientById = async (id: string): Promise<Patient> => {
    const response = await axiosInstance.get(`/patients/${id}`);
    return response.data;
};

// 4. Hasta Güncelleme (Aktif/Pasif veya Bilgi Düzenleme)
export const updatePatient = async (id: string, data: Partial<Patient>): Promise<Patient> => {
    const response = await axiosInstance.patch(`/patients/${id}`, data);
    return response.data;
};

// 5. Hastayı Kalıcı Olarak Silme
export const deletePatient = async (id: string): Promise<void> => {
    await axiosInstance.delete(`/patients/${id}`);
};