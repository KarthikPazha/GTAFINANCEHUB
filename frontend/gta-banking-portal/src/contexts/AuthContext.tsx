import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import api from '../services/apiClient';

interface User {
  username: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Check for existing token on app start
    const savedToken = localStorage.getItem('auth_token');
    const savedUser = localStorage.getItem('user_info');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      // Use dynamic API client which respects runtime config and proxy
      const response = await api.post('/auth/login', { username, password });
      
      const { token: newToken, user: userData } = response.data;
      
      setToken(newToken);
      setUser(userData);
      
      localStorage.setItem('auth_token', newToken);
      localStorage.setItem('user_info', JSON.stringify(userData));
      
      return true;
    } catch (error: any) {
      console.warn('Backend authentication failed, using mock authentication:', error);
      
      // Fallback to mock authentication for demo
      const validCredentials = [
        { username: 'admin', password: 'admin123' },
        { username: 'user', password: 'user123' },
        { username: 'john.doe', password: 'password123' },
        { username: 'jane.smith', password: 'secure456' }
      ];

      const isValid = validCredentials.some(cred => 
        cred.username === username && cred.password === password
      );

      if (isValid) {
        // Mock successful login
        const userData = { username, role: username === 'admin' ? 'admin' : 'user' };
        const mockToken = `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        setToken(mockToken);
        setUser(userData);
        
        localStorage.setItem('auth_token', mockToken);
        localStorage.setItem('user_info', JSON.stringify(userData));
        
        return true;
      } else {
        console.error('Login failed: Invalid credentials');
        return false;
      }
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_info');
  };

  const isAuthenticated = !!(user && token);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
