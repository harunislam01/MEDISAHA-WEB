/**
 * @file useAuthMutations.ts
 * @description React Query mutation hook for user authentication and Redux credentials storage.
 */

import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axiosInstance from '../api/axios';
import { setCredentials } from '../features/auth/authSlice';
import type { LoginFormData } from '../features/auth/schemas/auth.schema';
import toast from 'react-hot-toast';

export const useLoginMutation = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    return useMutation({
        mutationFn: async (data: LoginFormData) => {
            const response = await axiosInstance.post('/auth/login', data);
            return response.data;
        },
        onSuccess: (data) => {
            const actualToken = data.access_token || data.token;

            if (!actualToken || !data.user) {
                toast.error('Sunucudan eksik oturum verisi döndü.');
                return;
            }

            dispatch(setCredentials({
                token: actualToken,
                user: data.user,
            }));

            if (data.user.role === 'ADMIN') {
                navigate('/institutions');
            } else if (data.user.role === 'INSTITUTION') {
                navigate('/institution-panel');
            } else if (data.user.role === 'EMPLOYEE') {
                navigate('/employee-panel');
            } else {
                navigate('/login');
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Giriş işlemi başarısız.');
        },
    });
};
