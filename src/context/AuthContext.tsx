import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserInfo, LoginResponse, SignupRequest } from '../types/auth.types';
import { authService } from '../services/authService';
import { STORAGE_KEYS } from '../utils/constants';

interface AuthContextType {
  user: UserInfo | null;
  token: string | null;
  login: (email: string, password: string) => Promise<UserInfo>;
  signup: (fullName: string, email: string, password: string, role?: 'customer' | 'admin') => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load user and token from localStorage on mount
    const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<UserInfo> => {
    const response: LoginResponse = await authService.login({ email, password });
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem(STORAGE_KEYS.TOKEN, response.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
    return response.user;
  };

  const signup = async (fullName: string, email: string, password: string, role: 'customer' | 'admin' = 'customer'): Promise<void> => {
    // Ensure all fields are explicitly included in the request
    const finalRole: 'customer' | 'admin' = role === 'admin' ? 'admin' : 'customer';
    const signupData: SignupRequest = {
      full_name: fullName.trim(),
      email: email.trim(),
      password: password,
      role: finalRole
    };
    await authService.signup(signupData);
    // After signup, automatically log in
    await login(email, password);
  };

  const logout = (): void => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    signup,
    logout,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
