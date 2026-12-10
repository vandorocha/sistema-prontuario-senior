import { createContext } from 'react';
import type { ClinicConfig, StaffProfile } from '../types';

export interface AuthContextValue {
  user: StaffProfile | null;
  clinicConfig: ClinicConfig;
  isDemo: boolean;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signInDemo: (userId?: string) => void;
  switchDemoUser: (userId: string) => void;
  resetDemoData: () => void;
  signOut: () => Promise<void>;
}

/** Contexto isolado do Provider para manter o Fast Refresh funcionando (react-refresh/only-export-components). */
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
