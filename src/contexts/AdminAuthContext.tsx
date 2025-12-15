import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';
import { useToast } from '@/hooks/use-toast';

// PIN for admin access (fallback)
const ADMIN_PIN = '84969921';

// Admin credentials (for initial setup)
const ADMIN_ACCOUNTS = {
  'nyamai': { password: 'BushWine2@!3', role: 'super_admin', permissions: { packages: true, bookings: true, gallery: true, settings: true, users: true, contacts: true } },
  'editor': { password: 'WineBush!@20', role: 'editor', permissions: { packages: true, bookings: true, gallery: true, settings: true, users: false, contacts: true } },
};

interface AdminPermissions {
  packages?: boolean;
  bookings?: boolean;
  gallery?: boolean;
  settings?: boolean;
  users?: boolean;
  contacts?: boolean;
}

interface Admin {
  id: string;
  username: string;
  full_name?: string;
  role: string;
  permissions: AdminPermissions;
}

interface AdminAuthContextType {
  admin: Admin | null;
  user: User | null;
  session: Session | null;
  loading: boolean;
  login: (pin: string) => Promise<void>;
  loginWithPassword: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: keyof AdminPermissions) => boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Check admin status after auth state changes
          setTimeout(() => {
            checkAdminStatus(session.user);
          }, 0);
        } else {
          // Check localStorage for local auth
          const storedAdmin = localStorage.getItem('admin_auth');
          if (storedAdmin) {
            try {
              const parsedAdmin = JSON.parse(storedAdmin);
              setAdmin(parsedAdmin);
            } catch {
              localStorage.removeItem('admin_auth');
            }
          } else {
            setAdmin(null);
          }
          setLoading(false);
        }
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        checkAdminStatus(session.user);
      } else {
        // Check localStorage for local auth
        const storedAdmin = localStorage.getItem('admin_auth');
        if (storedAdmin) {
          try {
            const parsedAdmin = JSON.parse(storedAdmin);
            setAdmin(parsedAdmin);
          } catch {
            localStorage.removeItem('admin_auth');
          }
        }
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkAdminStatus(user: User) {
    try {
      // Check if user has admin role
      const { data: isAdmin } = await supabase.rpc('is_admin');
      
      if (isAdmin) {
        setAdmin({
          id: user.id,
          username: user.email || 'admin',
          full_name: user.user_metadata?.full_name,
          role: 'admin',
          permissions: {
            packages: true,
            bookings: true,
            gallery: true,
            settings: true,
            users: true,
            contacts: true,
          },
        });
      } else {
        setAdmin(null);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(pin: string) {
    // PIN-based authentication (for admin access without Supabase Auth)
    if (pin === ADMIN_PIN) {
      const adminData: Admin = {
        id: 'pin-admin',
        username: 'admin',
        full_name: 'Administrator',
        role: 'super_admin',
        permissions: {
          packages: true,
          bookings: true,
          gallery: true,
          settings: true,
          users: true,
          contacts: true,
        },
      };
      
      setAdmin(adminData);
      localStorage.setItem('admin_auth', JSON.stringify(adminData));
      
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in.',
      });
    } else {
      toast({
        title: 'Login failed',
        description: 'Invalid PIN',
        variant: 'destructive',
      });
      throw new Error('Invalid PIN');
    }
  }

  async function loginWithPassword(username: string, password: string) {
    // Check local admin accounts first
    const adminAccount = ADMIN_ACCOUNTS[username as keyof typeof ADMIN_ACCOUNTS];
    
    if (adminAccount && adminAccount.password === password) {
      const adminData: Admin = {
        id: `local-${username}`,
        username: username,
        full_name: username === 'nyamai' ? 'Super Admin' : 'Editor',
        role: adminAccount.role,
        permissions: adminAccount.permissions,
      };
      
      setAdmin(adminData);
      localStorage.setItem('admin_auth', JSON.stringify(adminData));
      
      toast({
        title: 'Welcome back!',
        description: `Successfully logged in as ${username}.`,
      });
      return;
    }

    // Try Supabase Auth as fallback
    try {
      const email = username.includes('@') ? username : `${username}@bushwineadventures.co.ke`;
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in.',
      });
    } catch (error: any) {
      // Check if it's an invalid credentials error for local accounts
      if (ADMIN_ACCOUNTS[username as keyof typeof ADMIN_ACCOUNTS]) {
        toast({
          title: 'Login failed',
          description: 'Invalid password',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Login failed',
          description: 'Invalid username or password',
          variant: 'destructive',
        });
      }
      throw error;
    }
  }

  async function logout() {
    try {
      await supabase.auth.signOut();
      setAdmin(null);
      setUser(null);
      setSession(null);
      localStorage.removeItem('admin_auth');
      
      toast({
        title: 'Logged out',
        description: 'Successfully logged out.',
      });
    } catch (error: any) {
      // Still clear local state even if Supabase signOut fails
      setAdmin(null);
      setUser(null);
      setSession(null);
      localStorage.removeItem('admin_auth');
      
      toast({
        title: 'Logged out',
        description: 'Successfully logged out.',
      });
    }
  }

  function hasPermission(permission: keyof AdminPermissions): boolean {
    if (!admin) return false;
    if (admin.role === 'super_admin') return true;
    return admin.permissions[permission] === true;
  }

  return (
    <AdminAuthContext.Provider value={{ 
      admin, 
      user, 
      session, 
      loading, 
      login, 
      loginWithPassword, 
      logout, 
      hasPermission 
    }}>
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
