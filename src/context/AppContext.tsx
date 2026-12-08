import { createContext, useContext, useMemo, type ReactNode } from 'react';
import {
  isDemoMode,
  isSupabaseConfigured,
} from '../services/supabaseClient';

interface AppContextValue {
  appName: string;
  tagline: string;
  isDemoMode: boolean;
  isSupabaseConfigured: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const value = useMemo<AppContextValue>(
    () => ({
      appName: import.meta.env.VITE_APP_NAME?.trim() || 'BackToYou',
      tagline: 'Your item comes back to you.',
      isDemoMode,
      isSupabaseConfigured,
    }),
    []
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return ctx;
}
