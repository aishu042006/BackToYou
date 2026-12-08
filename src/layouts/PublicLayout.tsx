import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';
import { Button } from '../components/Button';
import { Modal } from '../components/Modal';
import { PublicNavbar } from '../components/PublicNavbar';
import { useReducedMotion } from '../hooks/useReducedMotion';

type FooterDocKey = 'contact' | 'privacy' | 'terms' | null;

const FOOTER_DOCS: Record<
  Exclude<FooterDocKey, null>,
  { title: string; subtitle: string; body: string }
> = {
  contact: {
    title: 'Contact BackToYou',
    subtitle: 'Support & community assistance',
    body: 'Have a question about a lost item report, verification, or campus/community safety partnerships? Reach the BackToYou support team through your connected workspace administrator or project contact channel.',
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Privacy-first lost and found protection',
    body: 'BackToYou protects sensitive user information. Phone numbers, private email addresses, exact private locations, and owner verification secrets are never exposed in public listings or search results.',
  },
  terms: {
    title: 'Terms and Conditions',
    subtitle: 'Safe, honest community guidelines',
    body: 'Users agree to submit accurate lost or found item reports, respect ownership verification checks, and coordinate item returns in safe public locations without abusive or fraudulent claims.',
  },
};

export function PublicLayout({
  children,
  hideChrome = false,
}: {
  children: ReactNode;
  hideChrome?: boolean;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [activeDoc, setActiveDoc] = useState<FooterDocKey>(null);

  if (hideChrome) {
    return (
      <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F0FDF4] text-[#111827]">
        {children}
      </div>
    );
  }

  const handleAboutClick = () => {
    if (location.pathname !== '/') {
      navigate('/#about');
      return;
    }
    const aboutEl = document.getElementById('about');
    if (aboutEl) {
      aboutEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const docContent = activeDoc ? FOOTER_DOCS[activeDoc] : null;

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-white text-[#111827]">
      <PublicNavbar />

      <main className="flex-1">
        <motion.div
          key={location.pathname}
          initial={reducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      </main>

      {/* Section 7 – Footer */}
      <footer className="border-t border-[#E5E7EB] bg-[#F8FAFC] px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="self-start">
            <BrandLogo size="md" showTagline />
          </Link>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#64748B]"
          >
            <Link to="/" className="transition-colors hover:text-[#059669]">
              Home
            </Link>
            <button
              type="button"
              onClick={handleAboutClick}
              className="transition-colors hover:text-[#059669] cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('contact')}
              className="transition-colors hover:text-[#059669] cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('privacy')}
              className="transition-colors hover:text-[#059669] cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc('terms')}
              className="transition-colors hover:text-[#059669] cursor-pointer"
            >
              Terms and Conditions
            </button>
          </nav>
        </div>
      </footer>

      <Modal
        open={Boolean(docContent)}
        onClose={() => setActiveDoc(null)}
        title={docContent?.title ?? ''}
        description={docContent?.subtitle}
        size="sm"
        footer={
          <Button size="sm" onClick={() => setActiveDoc(null)}>
            Close
          </Button>
        }
      >
        <p className="text-sm leading-relaxed text-[#64748B]">
          {docContent?.body}
        </p>
      </Modal>
    </div>
  );
}
