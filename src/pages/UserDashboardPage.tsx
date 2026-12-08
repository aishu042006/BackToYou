import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileSearch,
  Inbox,
  KeyRound,
  Mail,
  Package,
  Phone,
  PlusCircle,
  SearchCheck,
  SearchX,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';
import {
  BagIllustration,
  KeysIllustration,
  PhoneIllustration,
  WalletIllustration,
  WatchIllustration,
} from '../assets/ItemIllustrations';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  LoadingIndicator,
  LoadingScreen,
  Modal,
} from '../components';
import { UserDashboardNavbar } from '../components/UserDashboardNavbar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  fetchUserDashboardData,
  markNotificationAsRead,
  updateAuthenticatedUserName,
  type UserDashboardData,
} from '../services/dashboardService';
import { supabase } from '../services/supabaseClient';
import type { ReportStatus } from '../types/database';
import { cn } from '../utils/cn';

const STATUS_LABEL: Record<
  ReportStatus,
  { label: string; variant: 'emerald' | 'neutral' | 'success' | 'warning' }
> = {
  open: { label: 'Open', variant: 'emerald' },
  processing: { label: 'Processing', variant: 'warning' },
  match_found: { label: 'Match Found', variant: 'emerald' },
  claim_pending: { label: 'Claim Pending', variant: 'warning' },
  verified: { label: 'Verified', variant: 'success' },
  recovered: { label: 'Recovered', variant: 'success' },
  closed: { label: 'Closed', variant: 'neutral' },
};

function formatDate(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function UserDashboardPage() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { showToast } = useToast();
  const {
    user,
    profile,
    displayName,
    loading: authLoading,
    refreshProfile,
    signOut,
  } = useAuth();

  const [dashboard, setDashboard] = useState<UserDashboardData | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [editedName, setEditedName] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const data = await fetchUserDashboardData(user.id);
      setDashboard(data);
    } catch (err) {
      setDataError(
        err instanceof Error
          ? err.message
          : 'Unable to load your dashboard data.'
      );
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadDashboard();
    }
  }, [user, loadDashboard]);

  useEffect(() => {
    setEditedName(displayName);
  }, [displayName]);

  if (authLoading) {
    return <LoadingScreen label="Loading your BackToYou dashboard…" />;
  }

  if (!user) {
    return <Navigate to="/auth?mode=login" replace />;
  }

  const handleLogout = async () => {
    await signOut();
    showToast({
      type: 'info',
      title: 'Logged out',
      description: 'You have been signed out of BackToYou.',
    });
    navigate('/');
  };

  const handleSaveSettings = async (event: FormEvent) => {
    event.preventDefault();
    if (!editedName.trim()) {
      showToast({
        type: 'error',
        title: 'Name required',
        description: 'Please enter your full name.',
      });
      return;
    }

    setSavingSettings(true);
    try {
      await updateAuthenticatedUserName(user.id, editedName);
      await refreshProfile();
      setSettingsOpen(false);
      showToast({
        type: 'success',
        title: 'Profile updated',
        description: 'Your display name has been saved.',
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Update failed',
        description:
          err instanceof Error ? err.message : 'Could not update profile.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendPasswordReset = async () => {
    if (!supabase || !user.email) return;
    setSendingReset(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/auth?mode=login`,
      });
      if (error) throw error;
      showToast({
        type: 'success',
        title: 'Reset email sent',
        description: `Check ${user.email} for a password reset link.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not send reset email',
        description:
          err instanceof Error ? err.message : 'Please try again later.',
      });
    } finally {
      setSendingReset(false);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await markNotificationAsRead(id);
      setDashboard((prev) =>
        prev
          ? {
              ...prev,
              notifications: prev.notifications.map((n) =>
                n.id === id ? { ...n, is_read: true } : n
              ),
            }
          : prev
      );
    } catch {
      // Non-blocking UI update
    }
  };

  const notifications = dashboard?.notifications ?? [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const recentReports = dashboard?.recentReports ?? [];
  const stats = dashboard?.stats ?? {
    myLostReports: 0,
    myFoundReports: 0,
    potentialMatches: 0,
    itemsRecovered: 0,
  };

  const userPhone =
    typeof user.user_metadata?.phone === 'string'
      ? user.user_metadata.phone
      : '';

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-[#F8FAFC] text-[#111827]">
      <UserDashboardNavbar
        unreadCount={unreadCount}
        onOpenProfile={() => setProfileOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onLogout={() => void handleLogout()}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-8 sm:px-6">
        {/* Section 4: Welcome Section */}
        <motion.section
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="border-[#E5E7EB] bg-white p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="space-y-2">
                <Badge variant="emerald">Your Item Comes Back To You</Badge>
                <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                  Welcome back, {displayName}! 👋
                </h1>
                <p className="text-sm text-[#64748B] sm:text-base">
                  Let&apos;s help bring lost belongings back to their owners.
                </p>
              </div>

              {/* Compact Lost-Belongings Illustration */}
              <div className="flex shrink-0 items-center gap-2 self-start rounded-2xl border border-[#D1FAE5] bg-[#F0FDF4] px-4 py-3 md:self-auto">
                <KeysIllustration className="h-12 w-12" />
                <WalletIllustration className="h-12 w-12" />
                <BagIllustration className="h-12 w-12" />
              </div>
            </div>
          </Card>
        </motion.section>

        {/* Schema Setup Notice (only if SQL tables are not yet created in Supabase) */}
        {dashboard?.schemaMissing ? (
          <Card className="border-[#FDE68A] bg-[#FFFBEB] p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-[#92400E]">
                Your account is signed in, but the Supabase database tables (
                <code>reports</code>, <code>matches</code>,{' '}
                <code>notifications</code>) are not created yet. Run{' '}
                <code>supabase/migrations/001_initial_schema.sql</code> in your
                Supabase SQL Editor to store reports and notifications.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadDashboard()}
                className="shrink-0 self-start sm:self-center"
              >
                Re-check Tables
              </Button>
            </div>
          </Card>
        ) : null}

        {/* Section 5: Main Action Cards */}
        <section aria-label="Main actions">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Card 1: I Lost Something (Emerald-themed) */}
            <motion.div
              whileHover={reducedMotion ? undefined : { y: -3 }}
              transition={{ duration: 0.16 }}
              className="h-full"
            >
              <Card
                onClick={() => navigate('/report/lost')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate('/report/lost');
                  }
                }}
                className="flex h-full cursor-pointer flex-col justify-between border-[#059669]/35 bg-white p-6 shadow-sm transition-all hover:border-[#059669] hover:shadow-md sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#059669] text-white">
                      <SearchX className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="pt-1 text-xl font-bold text-[#111827]">
                      I Lost Something
                    </h2>
                    <p className="text-sm leading-relaxed text-[#64748B]">
                      Tell us what you lost. We&apos;ll help you find it.
                    </p>
                  </div>

                  <div className="flex shrink-0 -space-x-2">
                    <KeysIllustration className="h-14 w-14 rounded-full border-2 border-white shadow-xs" />
                    <PhoneIllustration className="h-14 w-14 rounded-full border-2 border-white shadow-xs" />
                  </div>
                </div>

                <div className="mt-6 pt-2">
                  <Button
                    size="lg"
                    fullWidth
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/report/lost');
                    }}
                  >
                    Report Lost Item
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            </motion.div>

            {/* Card 2: I Found Something (Complementary Light-Green) */}
            <motion.div
              whileHover={reducedMotion ? undefined : { y: -3 }}
              transition={{ duration: 0.16 }}
              className="h-full"
            >
              <Card
                surface="soft-emerald"
                onClick={() => navigate('/select?intent=found')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate('/select?intent=found');
                  }
                }}
                className="flex h-full cursor-pointer flex-col justify-between border-[#D1FAE5] bg-[#F0FDF4] p-6 shadow-sm transition-all hover:border-[#059669] hover:shadow-md sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#047857]">
                      <SearchCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="pt-1 text-xl font-bold text-[#111827]">
                      I Found Something
                    </h2>
                    <p className="text-sm leading-relaxed text-[#64748B]">
                      Found something? Help reunite it with its owner.
                    </p>
                  </div>

                  <div className="flex shrink-0 -space-x-2">
                    <WatchIllustration className="h-14 w-14 rounded-full border-2 border-[#F0FDF4] shadow-xs" />
                    <BagIllustration className="h-14 w-14 rounded-full border-2 border-[#F0FDF4] shadow-xs" />
                  </div>
                </div>

                <div className="mt-6 pt-2">
                  <Button
                    variant="secondary"
                    size="lg"
                    fullWidth
                    className="border-[#059669]/30 bg-white text-[#047857] hover:bg-[#D1FAE5]"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate('/select?intent=found');
                    }}
                  >
                    Report Found Item
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Loading / Error State for Dashboard Data */}
        {dataLoading ? (
          <LoadingIndicator label="Loading your reports and activity…" />
        ) : dataError ? (
          <ErrorState
            title="Could not load dashboard data"
            description={dataError}
            onRetry={() => void loadDashboard()}
          />
        ) : (
          <>
            {/* Section 6: Dashboard Statistics */}
            <section aria-label="Your statistics" className="space-y-3">
              <h2 className="text-base font-semibold text-[#111827]">
                Your Activity Overview
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                {[
                  {
                    label: 'My Lost Reports',
                    value: stats.myLostReports,
                    Icon: ClipboardList,
                  },
                  {
                    label: 'My Found Reports',
                    value: stats.myFoundReports,
                    Icon: FileSearch,
                  },
                  {
                    label: 'Potential Matches',
                    value: stats.potentialMatches,
                    Icon: Sparkles,
                  },
                  {
                    label: 'Items Recovered',
                    value: stats.itemsRecovered,
                    Icon: ShieldCheck,
                  },
                ].map(({ label, value, Icon }) => (
                  <Card key={label} padding="sm" className="bg-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#64748B]">
                        {label}
                      </span>
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#059669]"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2 text-2xl font-bold tracking-tight text-[#111827]">
                      {value}
                    </p>
                  </Card>
                ))}
              </div>
            </section>

            {/* Sections 7 & 8: My Recent Reports + Recent Notifications */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Section 7: My Recent Reports */}
              <section id="my-reports" className="space-y-3 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#111827]">
                    My Recent Reports
                  </h2>
                  <Link to="/report/lost">
                    <Button variant="outline" size="sm">
                      <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      New Report
                    </Button>
                  </Link>
                </div>

                {recentReports.length === 0 ? (
                  <Card className="flex min-h-[240px] flex-col items-center justify-center gap-4 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D1FAE5] bg-[#F0FDF4] text-[#059669]">
                      <Inbox className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="max-w-sm space-y-1">
                      <p className="text-sm font-medium text-[#111827]">
                        No reports yet. Start by reporting a lost or found item.
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Your submitted lost and found reports will appear here.
                      </p>
                    </div>
                    <Link to="/select">
                      <Button size="sm">Create First Report</Button>
                    </Link>
                  </Card>
                ) : (
                  <div className="space-y-3">
                    {recentReports.map((report) => {
                      const statusMeta = STATUS_LABEL[report.status] ?? {
                        label: report.status,
                        variant: 'neutral' as const,
                      };
                      return (
                        <Card key={report.id} padding="sm" className="bg-white">
                          <div className="flex items-start gap-3.5">
                            {report.public_image_url ? (
                              <img
                                src={report.public_image_url}
                                alt={report.title}
                                className="h-14 w-14 shrink-0 rounded-lg border border-[#E5E7EB] object-cover"
                              />
                            ) : (
                              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] text-[#059669]">
                                <Package
                                  className="h-5 w-5"
                                  aria-hidden="true"
                                />
                              </span>
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="truncate text-sm font-semibold text-[#111827]">
                                  {report.title}
                                </h3>
                                <Badge variant={statusMeta.variant}>
                                  {statusMeta.label}
                                </Badge>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                                <Badge
                                  variant={
                                    report.report_type === 'lost'
                                      ? 'warning'
                                      : 'emerald'
                                  }
                                >
                                  {report.report_type === 'lost'
                                    ? 'Lost'
                                    : 'Found'}
                                </Badge>
                                <span>{report.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <Calendar
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  {formatDate(
                                    report.event_date || report.created_at
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Section 8: Recent Notifications */}
              <section
                id="recent-notifications"
                className="space-y-3 lg:col-span-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#111827]">
                    Recent Notifications
                  </h2>
                  {unreadCount > 0 ? (
                    <Badge variant="emerald">{unreadCount} unread</Badge>
                  ) : null}
                </div>

                {notifications.length === 0 ? (
                  <Card className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F8FAFC] text-[#64748B]">
                      <Bell className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="max-w-xs space-y-1">
                      <p className="text-sm font-medium text-[#111827]">
                        No notifications yet
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Potential matches, similar item alerts, and recovery
                        updates will appear here.
                      </p>
                    </div>
                  </Card>
                ) : (
                  <div className="space-y-2.5">
                    {notifications.map((note) => (
                      <Card
                        key={note.id}
                        padding="sm"
                        onClick={() => {
                          if (!note.is_read) {
                            void handleMarkNotificationRead(note.id);
                          }
                        }}
                        className={cn(
                          'transition-colors',
                          !note.is_read
                            ? 'cursor-pointer border-[#D1FAE5] bg-[#F0FDF4]/60 hover:bg-[#F0FDF4]'
                            : 'bg-white'
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={cn(
                              'mt-1 h-2 w-2 shrink-0 rounded-full',
                              note.is_read ? 'bg-[#CBD5E1]' : 'bg-[#059669]'
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#111827]">
                              {note.title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                              {note.body}
                            </p>
                            <p className="mt-1 text-[11px] text-[#64748B]">
                              {formatDate(note.created_at)}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-[#E5E7EB] bg-white px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <BrandLogo size="sm" showTagline />
          <p className="text-xs text-[#64748B]">
            Signed in as {user.email ?? displayName}
          </p>
        </div>
      </footer>

      {/* My Profile Modal */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="My Profile"
        description="Your authenticated BackToYou account details."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setProfileOpen(false);
                setSettingsOpen(true);
              }}
            >
              Edit in Settings
            </Button>
            <Button size="sm" onClick={() => setProfileOpen(false)}>
              Close
            </Button>
          </>
        }
      >
        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-sm">
          <div className="flex items-center gap-2.5">
            <User className="h-4 w-4 text-[#059669]" />
            <span className="text-[#64748B]">Name:</span>
            <span className="font-semibold text-[#111827]">{displayName}</span>
          </div>
          {user.email ? (
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#059669]" />
              <span className="text-[#64748B]">Email:</span>
              <span className="truncate font-medium text-[#111827]">
                {user.email}
              </span>
            </div>
          ) : null}
          {userPhone ? (
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#059669]" />
              <span className="text-[#64748B]">Phone:</span>
              <span className="font-medium text-[#111827]">{userPhone}</span>
            </div>
          ) : null}
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#059669]" />
            <span className="text-[#64748B]">Reward Points:</span>
            <Badge variant="emerald">{profile?.reward_points ?? 0} pts</Badge>
          </div>
        </div>
      </Modal>

      {/* Account Settings Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Account Settings"
        description="Update your display name or request a password reset email."
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSettingsOpen(false)}
              disabled={savingSettings}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="account-settings-form"
              size="sm"
              loading={savingSettings}
              loadingText="Saving…"
            >
              Save Changes
            </Button>
          </>
        }
      >
        <form
          id="account-settings-form"
          onSubmit={(e) => void handleSaveSettings(e)}
          className="space-y-4"
        >
          <Input
            label="Full Name"
            value={editedName}
            onChange={(e) => setEditedName(e.target.value)}
            required
          />

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
            <p className="text-xs font-medium text-[#111827]">Password</p>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Send a password reset link to {user.email}.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2.5"
              loading={sendingReset}
              onClick={() => void handleSendPasswordReset()}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              Send Password Reset Email
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
