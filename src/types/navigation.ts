export type ScreenStatus = 'ready' | 'loading' | 'empty' | 'error';

export type NavRouteId =
  | 'overview'
  | 'report-lost'
  | 'report-found'
  | 'my-reports'
  | 'matches'
  | 'messages'
  | 'rewards'
  | 'profile';

export interface NavRouteItem {
  id: NavRouteId;
  label: string;
  shortLabel: string;
  path: string;
  description: string;
}
