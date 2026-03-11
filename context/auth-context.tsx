import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, getSession, login as authLogin, register as authRegister, clearSession } from '@/lib/auth';
import { getDB } from '@/lib/database';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    login: async () => { },
    register: async () => { },
    logout: async () => { },
});

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadSession();
    }, []);

    async function loadSession() {
        try {
            // Initialize DB first
            await getDB();
            const session = await getSession();
            setUser(session);
        } catch (err) {
            console.error('Failed to load session:', err);
        } finally {
            setIsLoading(false);
        }
    }

    const login = useCallback(async (username: string, password: string) => {
        const loggedInUser = await authLogin(username, password);
        setUser(loggedInUser);
    }, []);

    const register = useCallback(async (username: string, password: string) => {
        const newUser = await authRegister(username, password);
        setUser(newUser);
    }, []);

    const logout = useCallback(async () => {
        await clearSession();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
