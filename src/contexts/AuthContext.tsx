import { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, UserRole } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  username: string | null;
  userRole: UserRole | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  markAsRevealed: () => Promise<void>;
  refreshUserRole: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserRole = async (email: string) => {
    const { data, error } = await supabase
      .from('user_roles')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (!error && data) {
      setUserRole(data);
      setUsername(data.username);
    }
  };

  const refreshUserRole = async () => {
    if (user?.email) {
      await fetchUserRole(user.email);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user?.email) {
        fetchUserRole(session.user.email);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
        if (session?.user?.email) {
          await fetchUserRole(session.user.email);
        } else {
          setUserRole(null);
          setUsername(null);
        }
        setLoading(false);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (username: string, password: string) => {
    const email = `${username.toLowerCase()}@wedding.local`;
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUserRole(null);
    setUsername(null);
  };

  const markAsRevealed = async () => {
    if (!userRole) return;

    const { error } = await supabase
      .from('user_roles')
      .update({ revealed: true })
      .eq('username', username);

    if (!error) {
      setUserRole({ ...userRole, revealed: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        username,
        userRole,
        loading,
        signIn,
        signOut,
        markAsRevealed,
        refreshUserRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
