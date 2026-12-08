import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';
import { cn } from '../utils/cn';
import { Button } from './Button';

/**
 * Public navbar implementing the exact Screen 1 specification:
 * Left: BackToYou logo + tagline; Right: Home, About, Login (outlined), Get Started (emerald).
 */
export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleAboutClick = () => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/#about');
      return;
    }
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="min-w-0 shrink">
          <BrandLogo size="md" showTagline />
        </Link>

        {/* Desktop & Tablet Navigation */}
        <div className="hidden md:flex md:items-center md:gap-5">
          <nav aria-label="Primary navigation" className="flex items-center gap-5">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'text-sm font-medium transition-colors',
                  isActive
                    ? 'text-[#059669]'
                    : 'text-[#64748B] hover:text-[#111827]'
                )
              }
            >
              Home
            </NavLink>
            <button
              type="button"
              onClick={handleAboutClick}
              className="text-sm font-medium text-[#64748B] transition-colors hover:text-[#111827] cursor-pointer"
            >
              About
            </button>
          </nav>

          <Link to="/auth">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>

        {/* Mobile Menu Trigger (<768px) */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] hover:bg-[#F8FAFC] md:hidden cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden border-t border-[#E5E7EB] bg-white md:hidden"
          >
            <div className="space-y-3 px-4 py-4">
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#111827] hover:bg-[#F8FAFC]"
                >
                  Home
                </Link>
                <button
                  type="button"
                  onClick={handleAboutClick}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#111827] cursor-pointer"
                >
                  About
                </button>
              </nav>

              <div className="border-t border-[#E5E7EB] pt-3">
                <Link to="/auth" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" fullWidth>
                    Get Started
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
