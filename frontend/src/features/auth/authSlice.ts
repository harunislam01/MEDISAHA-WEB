import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface User {
    id: string;
    fullName: string;
    email: string;
    role: 'EMPLOYEE' | 'INSTITUTION' | 'PATIENT' | 'ADMIN';
    institutionId?: string | null;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
}

const storedUser = localStorage.getItem('medisaha_user');
const parsedUser = storedUser ? JSON.parse(storedUser) : null;

const initialState: AuthState = {
    user: parsedUser,
    token: localStorage.getItem('medisaha_token'),
    // Sayfa yenilendiğinde token kaybolmasın diye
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
            // Kalıcı hafıza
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



