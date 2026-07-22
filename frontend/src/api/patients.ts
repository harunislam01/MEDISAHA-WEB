import axios from "axios";// Kendi yapılandırdığın axios dosyasının yolunu buraya yazmalısın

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
    const response = await axios.get('/patients', {
        params: { search },
    });
    return response.data;
};

// 2. Yeni Hasta Ekleme
export const createPatient = async (data: Omit<Patient, 'id' | 'isActive' | 'createdAt'>): Promise<Patient> => {
    const response = await axios.post('/patients', data);
    return response.data;
};