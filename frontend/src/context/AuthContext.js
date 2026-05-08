/**
 * Auth Context — persists user session in memory (privacy-safe).
 */
import React, { createContext, useContext, useState, useCallback } from 'react';
import { setToken, clearToken } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null); // { userId, username, role, token }

    const login = useCallback((tokenData) => {
        setToken(tokenData.access_token);
        setUser({
            userId: tokenData.user_id,
            username: tokenData.username,
            role: tokenData.role,
            token: tokenData.access_token,
        });
    }, []);

    const logout = useCallback(() => {
        clearToken();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
