import { useContext } from 'react';
import { AuthContext } from '../contexts/authContextValue';
import type { AuthContextValue } from '../contexts/authContextValue';

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider');
  }
  return ctx;
}
