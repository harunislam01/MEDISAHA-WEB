/**
 * @file axios.ts
 * @description Central Axios HTTP client with JWT request attachment and automatic 401 response handling.
 */

import axios from 'axios';
import { store } from '../store';

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

axiosInstance.interceptors.request.use(
    (config) => {
        let token = store.getState()?.auth?.token;

        if (!token && typeof window !== 'undefined') {
            try {
                token = localStorage.getItem('medisaha_token');

                if (token && token.startsWith('"') && token.endsWith('"')) {
                    token = token.slice(1, -1);
                }
            } catch (error) {
                console.error('LocalStorage token okuma hatası:', error);
            }
        }

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const isAuthRequest = error.config?.url?.includes('/login') || error.config?.url?.includes('/auth');

        if (error.response && error.response.status === 401 && !isAuthRequest) {
            store.dispatch({ type: 'auth/logout' });
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    },
);

export default axiosInstance;