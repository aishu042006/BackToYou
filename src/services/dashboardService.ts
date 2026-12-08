import type { AppNotification, ItemReport } from '../types/database';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export interface UserDashboardStats {
  myLostReports: number;
  myFoundReports: number;
  potentialMatches: number;
  itemsRecovered: number;
}

export interface UserDashboardData {
  stats: UserDashboardStats;
  recentReports: ItemReport[];
  notifications: AppNotification[];
  schemaMissing?: boolean;
}

function isMissingRelationError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes('404') ||
    lower.includes('does not exist') ||
    lower.includes('could not find the table') ||
    lower.includes('schema cache')
  );
}

/**
 * Fetches authenticated user's report counts, recent reports, match count, and notifications.
 * Returns zero counts when there is no data—never invents fake statistics.
 */
export async function fetchUserDashboardData(
  userId: string
): Promise<UserDashboardData> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      stats: {
        myLostReports: 0,
        myFoundReports: 0,
        potentialMatches: 0,
        itemsRecovered: 0,
      },
      recentReports: [],
      notifications: [],
    };
  }

  const [reportsRes, notificationsRes] = await Promise.all([
    supabase
      .from('reports')
      .select(
        'id, user_id, report_type, title, category, color, brand, event_date, location_name, approx_lat, approx_lng, description, public_image_url, ai_tags, status, is_flagged, created_at, updated_at'
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(6),
  ]);

  if (reportsRes.error) {
    if (isMissingRelationError(reportsRes.error.message)) {
      return {
        stats: {
          myLostReports: 0,
          myFoundReports: 0,
          potentialMatches: 0,
          itemsRecovered: 0,
        },
        recentReports: [],
        notifications: [],
        schemaMissing: true,
      };
    }
    throw new Error(reportsRes.error.message);
  }

  if (notificationsRes.error && !isMissingRelationError(notificationsRes.error.message)) {
    throw new Error(notificationsRes.error.message);
  }

  const allReports = (reportsRes.data ?? []) as ItemReport[];
  const reportIds = allReports.map((r) => r.id);

  let potentialMatches = 0;
  if (reportIds.length > 0) {
    const idList = reportIds.join(',');
    const matchesRes = await supabase
      .from('matches')
      .select('id', { count: 'exact', head: true })
      .or(`lost_report_id.in.(${idList}),found_report_id.in.(${idList})`);

    if (!matchesRes.error) {
      potentialMatches = matchesRes.count ?? 0;
    }
  }

  const myLostReports = allReports.filter(
    (r) => r.report_type === 'lost'
  ).length;
  const myFoundReports = allReports.filter(
    (r) => r.report_type === 'found'
  ).length;
  const itemsRecovered = allReports.filter(
    (r) => r.status === 'recovered'
  ).length;

  return {
    stats: {
      myLostReports,
      myFoundReports,
      potentialMatches,
      itemsRecovered,
    },
    recentReports: allReports.slice(0, 5),
    notifications: (notificationsRes.data ?? []) as AppNotification[],
  };
}

export async function markNotificationAsRead(
  notificationId: string
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function updateAuthenticatedUserName(
  userId: string,
  fullName: string
): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const clean = fullName.trim();
  const { error: authErr } = await supabase.auth.updateUser({
    data: { full_name: clean },
  });
  if (authErr) throw new Error(authErr.message);

  const { error: profileErr } = await supabase
    .from('profiles')
    .upsert({ id: userId, full_name: clean });

  if (profileErr && !isMissingRelationError(profileErr.message)) {
    throw new Error(profileErr.message);
  }
}
