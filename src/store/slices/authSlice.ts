import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { User } from '@/types/api';
import { AUTH_ACCESS_TOKEN_KEY, AUTH_REFRESH_TOKEN_KEY, AUTH_USER_KEY } from '@/lib/auth-constants';
import { clearAuthCookie } from '@/lib/auth-cookie';

export interface AuthState {
  user: User | null; // Simpan data profil & role ('USER' | 'ADMIN')
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Kita ganti namanya jadi setCredentials agar lebih mencakup semuanya
    setCredentials: (
      state,
      action: PayloadAction<{
        accessToken: string;
        refreshToken?: string;
        user: User;
      }>
    ) => {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken ?? state.refreshToken;
      state.user = action.payload.user; // Sekarang role & nama tersimpan di sini
      state.isAuthenticated = true;
    },
    // Logout atau hapus semua data
    logout: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      state.isAuthenticated = false;
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
        window.localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
        window.localStorage.removeItem(AUTH_USER_KEY);
        clearAuthCookie();
      }
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
