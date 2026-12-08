import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

export interface UserDashboardNavbarProps {
  unreadCount: number;
  onOpenProfile: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserDashboardNavbar({
  unreadCount,
  onOpenProfile,
  onOpenSettings,
  onLogout,
}: UserDashboardNavbarProps) {
  const { displayName, profile, user } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const firstName = displayName.split(/\s+/)[0] || displayName;
  const initials = getInitials(displayName);
  const avatarUrl = profile?.avatar_url;

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Mobile Menu Button + BackToYou Logo */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC] md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link to="/dashboard" className="min-w-0 shrink">
            <BrandLogo size="md" />
          </Link>
        </div>

        {/* Center/Left Nav Links (Desktop & Tablet >=768px) */}
        <nav
          aria-label="Dashboard navigation"
          className="hidden md:flex md:items-center md:gap-6"
        >
          <Link
            to="/"
            className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#111827]"
          >
            Home
          </Link>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              cn(
                'text-sm font-medium transition-colors',
                isActive
                  ? 'text-[#059669]'
                  : 'text-[#64748B] hover:text-[#111827]'
              )
            }
          >
            Dashboard
          </NavLink>
          <button
            type="button"
            onClick={() => scrollToSection('my-reports')}
            className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#111827] cursor-pointer"
          >
            My Reports
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('recent-notifications')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] transition-colors hover:text-[#111827] cursor-pointer"
          >
            <span>Notifications</span>
            {unreadCount > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#059669] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            ) : null}
          </button>
        </nav>

        {/* Right: Bell + Profile Avatar Dropdown */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => scrollToSection('recent-notifications')}
            aria-label={`View notifications (${unreadCount} unread)`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#111827] cursor-pointer"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unreadCount > 0 ? (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#059669]" />
            ) : null}
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={dropdownOpen}
              className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white py-1 pr-2.5 pl-1 transition-colors hover:bg-[#F8FAFC] cursor-pointer"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D1FAE5] text-xs font-bold text-[#047857]">
                  {initials}
                </span>
              )}
              <span className="hidden max-w-[120px] truncate text-sm font-medium text-[#111827] sm:inline">
                {firstName}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 text-[#64748B]"
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {dropdownOpen ? (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg"
                >
                  <div className="border-b border-[#E5E7EB] px-3 py-2">
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {displayName}
                    </p>
                    {user?.email ? (
                      <p className="truncate text-xs text-[#64748B]">
                        {user.email}
                      </p>
                    ) : null}
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenProfile();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#111827] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <User className="h-4 w-4 text-[#059669]" />
                      <span>My Profile</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenSettings();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#111827] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
                    >
                      <Settings className="h-4 w-4 text-[#059669]" />
                      <span>Account Settings</span>
                    </button>
                  </div>

                  <div className="border-t border-[#E5E7EB] pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setDropdownOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Links (<768px) */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden border-t border-[#E5E7EB] bg-white md:hidden"
          >
            <nav
              aria-label="Mobile dashboard navigation"
              className="flex flex-col gap-1 px-4 py-3"
            >
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827]"
              >
                Home
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#059669] bg-[#F0FDF4]"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('my-reports')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827] cursor-pointer"
              >
                My Reports
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('recent-notifications')}
                className="flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827] cursor-pointer"
              >
                <span>Notifications</span>
                {unreadCount > 0 ? (
                  <span className="rounded-full bg-[#059669] px-2 py-0.5 text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </button>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
