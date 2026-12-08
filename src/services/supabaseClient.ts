import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';
const explicitDemo = import.meta.env.VITE_DEMO_MODE === 'true';

export const missingSupabaseEnvVars: string[] = [
  !supabaseUrl ? 'VITE_SUPABASE_URL' : null,
  !supabaseAnonKey ? 'VITE_SUPABASE_ANON_KEY' : null,
].filter((v): v is string => Boolean(v));

export const isSupabaseConfigured = missingSupabaseEnvVars.length === 0;
export const isDemoMode = explicitDemo || !isSupabaseConfigured;

/**
 * Supabase client initialized from environment variables.
 * Remains null when credentials are missing so demo mode operates safely without errors.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
