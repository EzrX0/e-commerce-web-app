import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getUser, login as apiLogin, logout as apiLogout, register as apiRegister } from '../api/auth';
import { getStoredToken, setStoredToken } from '../api/client';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(getStoredToken()));
    const { showToast } = useToast();

    const loadUser = useCallback(async () => {
        const token = getStoredToken();
        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const userData = await getUser();
            setUser(userData);
        } catch {
            setStoredToken(null);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    useEffect(() => {
        const handleExpired = () => {
            setUser(null);
            setStoredToken(null);
            showToast('Your session has expired. Please sign in again.', { type: 'error' });
        };
        const handleForbidden = () => {
            loadUser();
        };
        window.addEventListener('auth:expired', handleExpired);
        window.addEventListener('auth:forbidden', handleForbidden);
        return () => {
            window.removeEventListener('auth:expired', handleExpired);
            window.removeEventListener('auth:forbidden', handleForbidden);
        };
    }, [showToast, loadUser]);

    const login = async (credentials) => {
        const data = await apiLogin(credentials);
        setStoredToken(data.token);
        try {
            const freshUser = await getUser();
            setUser(freshUser);
            return freshUser;
        } catch {
            setUser(data.user);
            return data.user;
        }
    };

    const register = async (payload) => {
        const data = await apiRegister(payload);
        setStoredToken(data.token);
        setUser(data.user);
        return data.user;
    };

    const logout = async () => {
        try {
            await apiLogout();
        } catch {
            // Even if token was already invalidated, clear local session
        } finally {
            setStoredToken(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                loading,
                login,
                register,
                logout,
                refreshUser: loadUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
