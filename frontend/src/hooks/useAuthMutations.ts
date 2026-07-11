import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axiosInstance from "../api/axios";
import { setCredentials } from "../features/auth/authSlice";
import type { LoginFormData, RegisterFormData } from "../features/auth/schemas/auth.schema";


export const useLoginMutation = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    return useMutation({
        mutationFn: async (data: LoginFormData) => {
            const response = await axiosInstance.post('/auth/login', data);
            return response.data;
        },
        onSuccess: (data) => {
            dispatch(setCredentials({ token: data.accessToken, user: data.user }));
            navigate('/dashboard');
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || 'Giriş işlemi başarısız.');
        },
    });
};

export const useRegisterMutation = () => {
    const navigate = useNavigate();

    return useMutation({
        mutationFn: async (data: RegisterFormData) => {
            // NestJS backend auth/register endpoint'i
            const response = await axiosInstance.post('/auth/register', data);
            return response.data;
        },
        onSuccess: () => {
            alert('Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz.');
            navigate('/login');
        },
        onError: (error: any) => {
            alert(error.response?.data?.message || 'Kayıt esnasında bir hata oluştu.');
        }
    });
};
