/**
 * @file authSlice.ts
 * @description Redux slice for managing user session state, JWT tokens, and localStorage persistence.
 */

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { z } from 'zod';

export const UserSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    fullName: z.string().optional(),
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

const storedUser = typeof window !== 'undefined' ? localStorage.getItem('medisaha_user') : null;
let parsedUser: User | null = null;

if (storedUser) {
    try {
        const rawUser = JSON.parse(storedUser);
        const result = UserSchema.safeParse(rawUser);
        if (result.success) {
            parsedUser = result.data;
        } else {
            parsedUser = rawUser as User;
        }
    } catch (error) {
        console.error('LocalStorage parse hatası:', error);
    }
}

const initialState: AuthState = {
    user: parsedUser,
    token: typeof window !== 'undefined' ? localStorage.getItem('medisaha_token') : null,
    isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('medisaha_token') : false,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (
            state,
            action: PayloadAction<{ user: User; token: string }>,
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