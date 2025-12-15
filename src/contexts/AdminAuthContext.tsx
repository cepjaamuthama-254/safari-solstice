import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

interface AdminPermissions {
  packages?: boolean;
  bookings?: boolean;
  gallery?: boolean;
  settings?: boolean;
  users?: boolean;
  contacts?: boolean;
}

interface Admin {
  id: number;
  username: string;
  full_name?: string;
  role: string;
  permissions: AdminPermissions;
}

interface AdminAuthContextType {
  admin: Admin | null;
  loading: boolean;
  login: (pin: string) => Promise<void>;
  loginWithPassword: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: keyof AdminPermissions) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const data = await api.getAdminMe();
      setAdmin(data.admin);
    } catch (error) {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(pin: string) {
    try {
      const data = await api.adminLogin(pin);
      setAdmin(data.admin);
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in.',
      });
    } catch (error: any) {
      toast({
        title: 'Login failed',
        description: error.message,
        variant: 'destructive',
      });
      throw error;
    }
  }

  async function loginWithPassword(username: string, password: string) {
    try {
      const data = await api.adminLoginWithPassword(username, password);
      setAdmin(data.admin);
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in.',
      });
    } catch (error: any) {
      toast({
        title: 'Login failed',
        description: error.message,
        variant: 'destructive',
      });
      throw error;
    }
  }

  async function logout() {
    try {
      await api.adminLogout();
      setAdmin(null);
      toast({
        title: 'Logged out',
        description: 'Successfully logged out.',
      });
    } catch (error: any) {
      toast({
        title: 'Logout failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  }

  function hasPermission(permission: keyof AdminPermissions): boolean {
    if (!admin) return false;
    if (admin.role === 'super_admin') return true;
    return admin.permissions[permission] === true;
  }

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, loginWithPassword, logout, hasPermission }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
}
