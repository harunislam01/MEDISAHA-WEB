import axiosInstance from './axios';

export const fetchTasks = async () => {
    const response = await axiosInstance.get('/tasks');
    return response.data;
};

export const createTask = async (data: any) => {
    const response = await axiosInstance.post('/tasks', data);
    return response.data;
};

// Backend'de yeni yazdığımız %100 RESTful Atama endpoint'i!
export const assignTask = async (taskId: string, employeeId: string) => {
    const response = await axiosInstance.patch(`/tasks/${taskId}/assign`, { employeeId });
    return response.data;
};

// YENİ: Çalışanın kendi görevlerini getirme
export const fetchMyTasks = async () => {
    const response = await axiosInstance.get('/tasks/my-tasks');
    return response.data;
};

// YENİ: Görev durumunu güncelleme
export const updateTaskStatusApi = async (taskId: string, status: string) => {
    const response = await axiosInstance.patch(`/tasks/${taskId}/status`, { status });
    return response.data;
};