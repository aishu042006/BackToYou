import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';
import { useAppContext } from '../context/AppContext';
import { cn } from '../utils/cn';
import { MAIN_NAV_ITEMS } from '../utils/navigation';

export interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { isDemoMode } = useAppContext();

  return (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div className="space-y-6">
        <Link
          to="/"
          onClick={onNavigate}
          className="block rounded-lg px-2 py-1 transition-colors hover:bg-[#F8FAFC]"
        >
          <BrandLogo size="md" showTagline />
        </Link>

        <nav aria-label="Main navigation" className="space-y-1">
          {MAIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#F0FDF4] text-[#047857] border border-[#D1FAE5]'
                      : 'text-[#64748B] border border-transparent hover:bg-[#F8FAFC] hover:text-[#111827]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0',
                        isActive ? 'text-[#059669]' : 'text-[#64748B]'
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#111827]">
          <ShieldCheck className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          <span>{isDemoMode ? 'Demo Mode Active' : 'Environment Ready'}</span>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
          {isDemoMode
            ? 'Add Supabase credentials in .env to enable persistent storage and auth.'
            : 'Supabase client is configured from environment variables.'}
        </p>
      </div>
    </div>
  );
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Desktop / Tablet Sidebar (>=768px) */}
      <aside className="hidden md:block md:w-60 lg:w-64 shrink-0 border-r border-[#E5E7EB] bg-white sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer (<768px) */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#111827]/40 backdrop-blur-[1px]"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 h-full w-72 max-w-[85vw] border-r border-[#E5E7EB] bg-white shadow-xl"
            >
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="absolute top-4 right-3 rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent onNavigate={onCloseMobile} />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
