'use client';

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useResumeStore } from '@/lib/store';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setResumeData, login, logout } = useResumeStore();

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        useResumeStore.setState({
          isAuthenticated: true,
          user: {
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email!,
          }
        });
      } else {
        useResumeStore.setState({ isAuthenticated: false, user: null });
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        useResumeStore.setState({
          isAuthenticated: true,
          user: {
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email!,
          }
        });
      } else {
        useResumeStore.setState({ isAuthenticated: false, user: null });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return <>{children}</>;
}
