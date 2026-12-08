import { isSupabaseConfigured, supabase } from './supabaseClient';

export interface PlatformStats {
  totalReports: number;
  lostReports: number;
  foundReports: number;
  recoveredItems: number;
  source: 'database' | 'demo';
}

/**
 * Fetches live platform counts from Supabase when configured.
 * Returns honest zero counts in demo mode without inventing fake statistics.
 */
export async function fetchPlatformStats(): Promise<PlatformStats> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      totalReports: 0,
      lostReports: 0,
      foundReports: 0,
      recoveredItems: 0,
      source: 'demo',
    };
  }

  const [totalRes, lostRes, foundRes, recoveredRes] = await Promise.all([
    supabase.from('public_reports').select('id', { count: 'exact', head: true }),
    supabase
      .from('public_reports')
      .select('id', { count: 'exact', head: true })
      .eq('report_type', 'lost'),
    supabase
      .from('public_reports')
      .select('id', { count: 'exact', head: true })
      .eq('report_type', 'found'),
    supabase
      .from('public_reports')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'recovered'),
  ]);

  const firstError =
    totalRes.error ?? lostRes.error ?? foundRes.error ?? recoveredRes.error;
  if (firstError) {
    throw new Error(firstError.message);
  }

  return {
    totalReports: totalRes.count ?? 0,
    lostReports: lostRes.count ?? 0,
    foundReports: foundRes.count ?? 0,
    recoveredItems: recoveredRes.count ?? 0,
    source: 'database',
  };
}
