import { createContext, useContext } from 'react';
import type { Loaded } from './useApi';
import type { Stats } from './types';

export interface AdminContextValue {
  onUnauth: () => void;
  openUser: (id: number) => void;
  toast: (message: string) => void;
  stats: Loaded<Stats>;
  /** Incrémenté après chaque action : les listes ouvertes se rechargent. */
  version: number;
  changed: () => void;
}

export const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('AdminContext manquant');
  return ctx;
}
