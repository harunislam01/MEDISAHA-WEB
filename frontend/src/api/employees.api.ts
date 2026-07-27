import axiosInstance from './axios';
import type { CreateEmployeeInput, UpdateEmployeeInput } from '../features/institutions/schemas/employee.schema';

export interface Employee {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
    lastLatitude?: number;
    lastLongitude?: number;
    lastLocationAt?: string;
}

// 1. Tüm çalışanları getir
export const fetchEmployees = async (): Promise<Employee[]> => {
    const response = await axiosInstance.get('/employees');
    return response.data;
};

// 2. Dashboard istatistiklerini getir
export const fetchDashboardStats = async () => {
    const response = await axiosInstance.get('/employees/dashboard');
    return response.data;
};

// 3. Yeni çalışan ekle
export const createEmployee = async (data: CreateEmployeeInput) => {
    const response = await axiosInstance.post('/employees', data);
    return response.data;
};

// 4. Çalışan güncelle
export const updateEmployee = async (id: string, data: UpdateEmployeeInput) => {
    const response = await axiosInstance.patch(`/employees/${id}`, data);
    return response.data;
};

// Tekil çalışan verisini getiren API isteği
export const fetchEmployeeById = async (id: string) => {
    // axios instance adın projende 'axiosInstance' veya 'api' olabilir, kendi projene göre kontrol et.
    const response = await axiosInstance.get(`/employees/${id}`);
    return response.data;
};