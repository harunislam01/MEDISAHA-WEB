import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

export const UserSchema = z.object({
    id: z.string(),
    fullName: z.string().optional(), // Kural esnetildi: Backend bazen boş dönebilir
    email: z.string().email(),
    role: z.enum(['EMPLOYEE', 'INSTITUTION', 'PATIENT', 'ADMIN']),
    institutionId: z.string().nullable().optional(),
}).passthrough();

export type User = z.infer<typeof UserSchema>;

export const AuthStateSchema = z.object({
    user: UserSchema.nullable(),
    token: z.string().nullable(),
    isAuthenticated: z.boolean(),
});

export type AuthState = z.infer<typeof AuthStateSchema>;

const storedUser = localStorage.getItem('medisaha_user');
let parsedUser: User | null = null;

if (storedUser) {
    try {
        const rawUser = JSON.parse(storedUser);
        // .safeParse kullanarak uygulamanın token'ı ve kullanıcıyı aniden silmesini engelliyoruz
        const result = UserSchema.safeParse(rawUser);
        if (result.success) {
            parsedUser = result.data;
        } else {
            console.warn("Kullanıcı verisi şema ile tam uyuşmadı ama oturum korunuyor:", result.error);
            parsedUser = rawUser as User; // Veriyi kaybetmemek için ham haliyle kabul et
        }
    } catch (error) {
        console.error("Local storage parse hatası:", error);
    }
}

const initialState: AuthState = {
    user: parsedUser,
    token: localStorage.getItem('medisaha_token'),
    isAuthenticated: !!localStorage.getItem('medisaha_token'),
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (
            state,
            action: PayloadAction<{ user: User; token: string }>
        ) => {
            const { user, token } = action.payload;
            state.user = user;
            state.token = token;
            state.isAuthenticated = true;

            localStorage.setItem('medisaha_token', token);
            localStorage.setItem('medisaha_user', JSON.stringify(user));
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;

            localStorage.removeItem('medisaha_token');
            localStorage.removeItem('medisaha_user');
        },
    },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;