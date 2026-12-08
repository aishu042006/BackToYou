import { Menu, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';
import { useAppContext } from '../context/AppContext';
import { Badge } from './Badge';
import { Button } from './Button';

export interface NavbarProps {
  onOpenMobileMenu: () => void;
}

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const { isDemoMode } = useAppContext();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111827] transition-colors hover:bg-[#F8FAFC] md:hidden cursor-pointer"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>

          <Link to="/" className="min-w-0 md:hidden">
            <BrandLogo size="sm" />
          </Link>

          <div className="hidden md:flex md:items-center md:gap-2.5">
            <Badge variant={isDemoMode ? 'warning' : 'success'}>
              <span
                className={
                  isDemoMode
                    ? 'h-1.5 w-1.5 rounded-full bg-[#F59E0B]'
                    : 'h-1.5 w-1.5 rounded-full bg-[#16A34A]'
                }
              />
              {isDemoMode ? 'Demo Mode' : 'Supabase Connected'}
            </Badge>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="md:hidden">
            <Badge variant={isDemoMode ? 'warning' : 'success'}>
              {isDemoMode ? 'Demo' : 'Live'}
            </Badge>
          </div>

          <div className="hidden sm:flex sm:items-center sm:gap-2">
            <Link to="/report/found">
              <Button variant="outline" size="sm">
                Report Found
              </Button>
            </Link>
            <Link to="/report/lost">
              <Button size="sm">
                <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Report Lost
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
