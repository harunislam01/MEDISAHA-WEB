/**
 * @file axios.ts
 * @description Central Axios HTTP client with JWT request attachment and automatic 401 response handling.
 */

import axios from 'axios';
import { store } from '../store';

// Backend tüm uç noktaları "/api" önekiyle sunar. Önceden varsayılan adres "http://localhost:3000"
// idi (öneksiz), bu yüzden .env olmadan yapılan yerel çalıştırmada tüm istekler 404 dönüyordu.
// Canlıda VITE_API_URL mutlaka ayarlanmalıdır (örn. https://xxx.up.railway.app/api).
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
    console.error('VITE_API_URL tanımlı değil! Canlı ortamda API adresi ayarlanmalıdır.');
}

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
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
            } catch {
                // Silently fallback if localStorage is inaccessible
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

// YENİ: Lisans/aktiflik engeli olduğunu bildiren backend hata kodları. Bunlar normal bir
// 401 (yanlış şifre) ile karıştırılmamalı — kullanıcının şifresi doğru ama erişimi admin/lisans
// tarafından kısıtlanmış. Bu yüzden /login'e değil, durumu açıklayan ayrı bir sayfaya yönlendirilir.
const LICENSE_BLOCK_ERROR_CODES = ['ACCOUNT_INACTIVE', 'INSTITUTION_INACTIVE', 'LICENSE_EXPIRED'];

axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const isAuthRequest = error.config?.url?.includes('/login') || error.config?.url?.includes('/auth');
        const errorCode = error.response?.data?.errorCode;

        if (error.response?.status === 403 && LICENSE_BLOCK_ERROR_CODES.includes(errorCode)) {
            store.dispatch({ type: 'auth/logout' });
            if (typeof window !== 'undefined') {
                const message = encodeURIComponent(error.response.data?.message || '');
                window.location.href = `/license-blocked?reason=${errorCode}&message=${message}`;
            }
            return Promise.reject(error);
        }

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