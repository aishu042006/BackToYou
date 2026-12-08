import {
  Award,
  FileText,
  LayoutDashboard,
  MessageSquare,
  PackageCheck,
  SearchCheck,
  SearchX,
  User,
  type LucideIcon,
} from 'lucide-react';
import type { NavRouteItem } from '../types/navigation';

export interface AppNavItem extends NavRouteItem {
  icon: LucideIcon;
  mobileQuick?: boolean;
}

export const MAIN_NAV_ITEMS: AppNavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    path: '/',
    description: 'Platform health, active environment status, and core module shortcuts.',
    icon: LayoutDashboard,
    mobileQuick: true,
  },
  {
    id: 'report-lost',
    label: 'Report Lost',
    shortLabel: 'Lost',
    path: '/report/lost',
    description: 'Report a missing item with details, photo upload, and private verification.',
    icon: SearchX,
    mobileQuick: true,
  },
  {
    id: 'report-found',
    label: 'Report Found',
    shortLabel: 'Found',
    path: '/report/found',
    description: 'Log a found item safely without exposing sensitive identifying details.',
    icon: PackageCheck,
    mobileQuick: true,
  },
  {
    id: 'my-reports',
    label: 'My Reports',
    shortLabel: 'Reports',
    path: '/my-reports',
    description: 'Track your open, processing, matched, and recovered item reports.',
    icon: FileText,
  },
  {
    id: 'matches',
    label: 'AI Matches',
    shortLabel: 'Matches',
    path: '/matches',
    description: 'Review potential matches surfaced by the BackToYou matching pipeline.',
    icon: SearchCheck,
    mobileQuick: true,
  },
  {
    id: 'messages',
    label: 'Messages',
    shortLabel: 'Chat',
    path: '/messages',
    description: 'Coordinate verified handovers securely without sharing phone numbers.',
    icon: MessageSquare,
  },
  {
    id: 'rewards',
    label: 'Rewards',
    shortLabel: 'Rewards',
    path: '/rewards',
    description: 'View Good Samaritan points and verified recovery badges.',
    icon: Award,
  },
  {
    id: 'profile',
    label: 'Profile',
    shortLabel: 'Profile',
    path: '/profile',
    description: 'Manage account details, security preferences, and recovery history.',
    icon: User,
    mobileQuick: true,
  },
];
