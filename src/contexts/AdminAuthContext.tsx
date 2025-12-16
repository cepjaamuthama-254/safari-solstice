import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';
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
          setAdmin(null);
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
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function checkAdminStatus(user: User) {
    try {
      // Check if user has admin role using database function
      const { data: isAdmin, error } = await supabase.rpc('is_admin');
      
      if (error) {
        console.error('Error checking admin status:', error);
        setAdmin(null);
        setLoading(false);
        return;
      }
      
      if (isAdmin) {
        // Get user profile for additional info
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('user_id', user.id)
          .maybeSingle();

        setAdmin({
          id: user.id,
          username: user.email || 'admin',
          full_name: profile?.full_name || user.user_metadata?.full_name,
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

  async function loginWithPassword(username: string, password: string) {
    try {
      // Construct email from username if not an email
      const email = username.includes('@') ? username : `${username}@bushwineadventures.co.ke`;
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        toast({
          title: 'Login failed',
          description: error.message || 'Invalid username or password',
          variant: 'destructive',
        });
        throw error;
      }
      
      // The onAuthStateChange will handle setting the admin state
      toast({
        title: 'Welcome back!',
        description: 'Successfully logged in.',
      });
    } catch (error: any) {
      if (error.message !== 'Invalid username or password') {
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
      
      toast({
        title: 'Logged out',
        description: 'Successfully logged out.',
      });
    } catch (error: any) {
      // Still clear local state even if Supabase signOut fails
      setAdmin(null);
      setUser(null);
      setSession(null);
      
      toast({
        title: 'Logged out',
        description: 'Successfully logged out.',
      });
    }
  }

  function hasPermission(permission: keyof AdminPermissions): boolean {
    if (!admin) return false;
    if (admin.role === 'admin' || admin.role === 'super_admin') return true;
    return admin.permissions[permission] === true;
  }

  return (
    <AdminAuthContext.Provider value={{ 
      admin, 
      user, 
      session, 
      loading, 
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