import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import axiosInstance from "../api/axios";
import { setCredentials } from "../features/auth/authSlice";
import type { LoginFormData } from "../features/auth/schemas/auth.schema";
import toast from "react-hot-toast";


export const useLoginMutation = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    return useMutation({
        mutationFn: async (data: LoginFormData) => {
            const response = await axiosInstance.post('/auth/login', data);
            return response.data;
        },
        onSuccess: (data) => {
            // Backend access_token dönüyorsa onu al, token dönüyorsa onu al
            const actualToken = data.access_token || data.token;

            // Eğer backend'den 'user' objesi gelmiyorsa burada patlar.
            // Lütfen backend login servisinin user objesini de döndüğünden emin ol.
            if (!actualToken || !data.user) {
                alert("Sunucudan eksik veri döndü! Backend'i kontrol edin.");
                return;
            }

            dispatch(setCredentials({
                token: actualToken,
                user: data.user
            }));

            if (data.user?.role === 'ADMIN') {
                navigate('/institutions');
            } else if (data.user?.role === 'INSTITUTION') {
                navigate('/institution-panel'); // Kurum dashboard rotan
            } else {
                navigate('/dashboard');
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Giriş işlemi başarısız.');
        },
    });
};

// export const useRegisterMutation = () => {
//     const navigate = useNavigate();

//     return useMutation({
//         mutationFn: async (data: RegisterFormData) => {
//             // NestJS backend auth/register endpoint'i
//             const response = await axiosInstance.post('/auth/register', data);
//             return response.data;
//         },
//         onSuccess: () => {
//             alert('Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz.');
//             navigate('/login');
//         },
//         onError: (error: any) => {
//             alert(error.response?.data?.message || 'Kayıt esnasında bir hata oluştu.');
//         }
//     });
// };
