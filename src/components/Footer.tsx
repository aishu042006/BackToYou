import { Link } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-[#F8FAFC] px-4 py-6 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <BrandLogo size="sm" showTagline />

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#64748B]"
        >
          <Link to="/" className="hover:text-[#059669] transition-colors">
            Overview
          </Link>
          <Link
            to="/report/lost"
            className="hover:text-[#059669] transition-colors"
          >
            Report Lost
          </Link>
          <Link
            to="/report/found"
            className="hover:text-[#059669] transition-colors"
          >
            Report Found
          </Link>
          <Link to="/matches" className="hover:text-[#059669] transition-colors">
            AI Matches
          </Link>
          <Link to="/profile" className="hover:text-[#059669] transition-colors">
            Profile
          </Link>
        </nav>
      </div>
    </footer>
  );
}
