import axios from 'axios';
import { store } from '../store';


const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor: Her istek çıkmadan hemen önce çalışır
axiosInstance.interceptors.request.use(
    (config) => {
        // Redux Store'dan güncel state'i ve token'ı çekiyoruz
        const token = store.getState().auth.token;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor: Backend'den hata döndüğünde (Örn: Token süresi bittiyse) yakalar
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token geçersiz veya süresi dolmuşsa kullanıcıyı temizle ve login'e at
            store.dispatch({ type: 'auth/logout' });
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;