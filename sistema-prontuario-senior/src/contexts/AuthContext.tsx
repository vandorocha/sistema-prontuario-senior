import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { defaultClinicConfig } from '../config/clinicConfig';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { dataService } from '../services/dataService';
import type { ClinicConfig, StaffProfile } from '../types';
import { AuthContext } from './authContextValue';


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StaffProfile | null>(null);
  const [clinicConfig, setClinicConfig] = useState<ClinicConfig>(defaultClinicConfig);
  const [isDemo, setIsDemo] = useState<boolean>(!isSupabaseConfigured);
  const [loading, setLoading] = useState<boolean>(true);

  const loadClinicConfig = useCallback(async () => {
    try {
      const config = await dataService.getClinicConfig();
      setClinicConfig(config);
    } catch {
      setClinicConfig(defaultClinicConfig);
    }
  }, []);

  const loadSupabaseProfile = useCallback(async (userId: string, email: string) => {
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data || !data.active) return null;

    return {
      id: data.id,
      fullName: data.full_name,
      email,
      role: data.role,
      professionalRegistry: data.professional_registry || 'Equipe Clínica',
      active: data.active,
    } satisfies StaffProfile;
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      await loadClinicConfig();

      const demoUser = dataService.getCurrentDemoUser();
      if (demoUser) {
        if (mounted) {
          setUser(demoUser);
          setIsDemo(true);
          setLoading(false);
        }
        return;
      }

      if (supabase && isSupabaseConfigured) {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user && mounted) {
          const profile = await loadSupabaseProfile(
            session.user.id,
            session.user.email || ''
          );
          setUser(profile);
          setIsDemo(false);
        }
      }

      if (mounted) {
        setLoading(false);
      }
    }

    bootstrap();

    if (supabase && isSupabaseConfigured) {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (dataService.getCurrentDemoUser()) return;

        if (session?.user) {
          const profile = await loadSupabaseProfile(
            session.user.id,
            session.user.email || ''
          );
          setUser(profile);
          setIsDemo(false);
        } else {
          setUser(null);
        }
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, [loadClinicConfig, loadSupabaseProfile]);

  const signInWithEmail = async (email: string, password: string) => {
    if (!supabase || !isSupabaseConfigured) {
      throw new Error('Supabase não configurado neste ambiente. Utilize o Modo Demonstração.');
    }

    dataService.logoutDemo();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error('E-mail ou senha inválidos.');
    }

    if (data.user) {
      const profile = await loadSupabaseProfile(data.user.id, data.user.email || email);
      if (!profile) {
        await supabase.auth.signOut();
        throw new Error('Perfil profissional inativo ou não encontrado.');
      }
      setUser(profile);
      setIsDemo(false);
    }
  };

  const signInDemo = (userId?: string) => {
    const demoUser = dataService.loginDemo(userId);
    setUser(demoUser);
    setIsDemo(true);
  };

  const switchDemoUser = (userId: string) => {
    const demoUser = dataService.loginDemo(userId);
    setUser(demoUser);
    setIsDemo(true);
  };

  const resetDemoData = () => {
    dataService.resetDemoData();
    window.location.reload();
  };

  const signOut = async () => {
    if (isDemo) {
      dataService.logoutDemo();
      setUser(null);
      return;
    }

    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        clinicConfig,
        isDemo,
        loading,
        signInWithEmail,
        signInDemo,
        switchDemoUser,
        resetDemoData,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
