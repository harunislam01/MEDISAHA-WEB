import axiosInstance from './axios';

export interface Patient {
    id: string;
    name: string;
    identityNo: string;
    phone: string;
    address: string;
    description?: string;
    isActive: boolean;
    createdAt: string;
}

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