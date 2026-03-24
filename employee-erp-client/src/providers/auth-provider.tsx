import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import { setAccessToken } from '@/lib/api';
import { useRefreshMutation, useLogoutMutation } from '@/features/auth/hooks/use-auth-mutations';
import type { User } from '@/features/auth/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  setSession: (userData: { user: User; accessToken: string }) => void;
  logout: () => void;
  isLoading: boolean;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { mutateAsync: refreshMutation } = useRefreshMutation();
  const { mutateAsync: logoutMutation } = useLogoutMutation();

  const setSession = useCallback((userData: { user: User; accessToken: string }) => {
    setUser(userData.user);
    setAccessToken(userData.accessToken);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutMutation();
    } catch (error) {
      console.error('Logout failed', error);
    } finally {
      setUser(null);
      setAccessToken(null);
    }
  }, [logoutMutation]);

  const checkAuth = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await refreshMutation();
      if (response.success && response.data.accessToken) {
        setAccessToken(response.data.accessToken);
        setUser(response.data.user);
      }
    } catch (error) {
      console.error('Session restoration failed', error);
      setUser(null);
      setAccessToken(null);
    } finally {
      setIsLoading(false);
    }
  }, [refreshMutation]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        isAuthenticated: !!user, 
        setSession, 
        logout, 
        isLoading,
        checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
