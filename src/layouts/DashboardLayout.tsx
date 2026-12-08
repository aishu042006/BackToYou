import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { cn } from '../utils/cn';
import { MAIN_NAV_ITEMS } from '../utils/navigation';

const MOBILE_BOTTOM_ITEMS = MAIN_NAV_ITEMS.filter((item) => item.mobileQuick);

export function DashboardLayout({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-hidden bg-[#F8FAFC] text-[#111827]">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:pb-10">
          <motion.div
            key={location.pathname}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>

        <div className="pb-16 md:pb-0">
          <Footer />
        </div>
      </div>

      {/* Mobile Bottom Navigation (<768px) */}
      <nav
        aria-label="Quick mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E5E7EB] bg-white/95 backdrop-blur-sm md:hidden"
      >
        <div className="grid grid-cols-5 items-center px-1 py-1.5">
          {MOBILE_BOTTOM_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1.5 text-center transition-colors',
                    isActive
                      ? 'text-[#059669]'
                      : 'text-[#64748B] hover:text-[#111827]'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="w-full truncate text-[10px] font-medium">
                  {item.shortLabel}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
