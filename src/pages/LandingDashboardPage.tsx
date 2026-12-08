import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  FileText,
  Handshake,
  Headphones,
  Laptop,
  Lock,
  PackageCheck,
  RefreshCw,
  SearchCheck,
  SearchX,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import {
  BagIllustration,
  JewelleryIllustration,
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
  LoadingIndicator,
} from '../components';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  fetchPlatformStats,
  type PlatformStats,
} from '../services/statsService';

const HERO_ITEMS = [
  { label: 'Keys', Illustration: KeysIllustration, delay: 0 },
  { label: 'Mobile Phone', Illustration: PhoneIllustration, delay: 0.35 },
  { label: 'Watch', Illustration: WatchIllustration, delay: 0.7 },
  { label: 'Wallet', Illustration: WalletIllustration, delay: 0.25 },
  { label: 'Backpack', Illustration: BagIllustration, delay: 0.6 },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: '01',
    title: 'Report Your Item',
    description: 'Tell us what you lost or found.',
    Icon: ClipboardList,
  },
  {
    number: '02',
    title: 'AI Finds Matches',
    description: 'Our intelligent system searches for similar items.',
    Icon: Sparkles,
  },
  {
    number: '03',
    title: 'Verify Ownership',
    description: 'Securely confirm that the item belongs to you.',
    Icon: ShieldCheck,
  },
  {
    number: '04',
    title: 'Get It Back',
    description: 'Connect and arrange a safe return.',
    Icon: PackageCheck,
  },
];

interface ExploreCategoryItem {
  id: string;
  label: string;
  Illustration?: ComponentType<{ className?: string }>;
  Icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const EXPLORE_CATEGORIES: ExploreCategoryItem[] = [
  { id: 'keys', label: 'Keys', Illustration: KeysIllustration },
  { id: 'mobile-phone', label: 'Mobile Phones', Illustration: PhoneIllustration },
  { id: 'watch', label: 'Watches', Illustration: WatchIllustration },
  {
    id: 'gold-jewellery',
    label: 'Gold & Jewellery',
    Illustration: JewelleryIllustration,
  },
  { id: 'wallet', label: 'Wallets', Illustration: WalletIllustration },
  {
    id: 'bag-backpack',
    label: 'Bags & Backpacks',
    Illustration: BagIllustration,
  },
  { id: 'laptop', label: 'Laptops', Icon: Laptop },
  { id: 'earphones', label: 'Earphones', Icon: Headphones },
  { id: 'documents', label: 'Documents', Icon: FileText },
  { id: 'books', label: 'Books', Icon: BookOpen },
];

const WHY_FEATURES = [
  {
    title: 'AI-Powered Matching',
    description:
      'Discover similar items through intelligent image and description analysis.',
    Icon: Sparkles,
  },
  {
    title: 'Secure Verification',
    description:
      'Help ensure belongings reach their rightful owners.',
    Icon: ShieldCheck,
  },
  {
    title: 'Privacy First',
    description:
      'Keep personal information and private details protected.',
    Icon: Lock,
  },
  {
    title: 'Safe Recovery',
    description:
      'Coordinate item returns through a secure communication experience.',
    Icon: Handshake,
  },
];

export function LandingDashboardPage() {
  const reducedMotion = useReducedMotion();
  const location = useLocation();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPlatformStats();
      setStats(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load statistics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (location.hash === '#about') {
      const el = document.getElementById('about');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.hash]);

  const statItems = stats
    ? [
        { label: 'Total Reports', value: stats.totalReports },
        { label: 'Lost Reports', value: stats.lostReports },
        { label: 'Found Reports', value: stats.foundReports },
        { label: 'Recovered Items', value: stats.recoveredItems },
      ]
    : [];

  return (
    <div className="bg-white">
      {/* SECTION 1 – HERO */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <Badge variant="emerald">Your item comes back to you.</Badge>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl lg:text-5xl lg:leading-[1.12]">
              Lost Something? Let&apos;s Bring It Back To You.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg">
              BackToYou makes it easier to report lost belongings, discover
              found items and reconnect people with what matters.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link to="/select?intent=lost" className="w-full sm:w-auto">
                <Button size="lg" fullWidth className="h-12 px-6 text-base">
                  <SearchX className="h-5 w-5" aria-hidden="true" />
                  I Lost Something
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>

              <Link to="/select?intent=found" className="w-full sm:w-auto">
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  className="h-12 px-6 text-base"
                >
                  <SearchCheck className="h-5 w-5" aria-hidden="true" />
                  I Found Something
                </Button>
              </Link>
            </div>
          </div>

          {/* Improved Right-Side Illustration: Keys, Mobile phone, Watch, Wallet, Backpack */}
          <div className="lg:col-span-6">
            <Card
              surface="soft-emerald"
              className="relative overflow-hidden border-[#D1FAE5] p-5 sm:p-7"
            >
              <div className="mb-5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#047857]">
                  Everyday Items We Help Reconnect
                </span>
                <Badge variant="emerald">Protected Returns</Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                {HERO_ITEMS.map(({ label, Illustration, delay }, index) => (
                  <motion.div
                    key={label}
                    animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
                    transition={
                      reducedMotion
                        ? undefined
                        : {
                            duration: 3.4,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay,
                          }
                    }
                    className={
                      index < 3
                        ? 'sm:col-span-2'
                        : index === 3
                          ? 'sm:col-span-3'
                          : 'col-span-2 sm:col-span-3'
                    }
                  >
                    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white p-4 text-center shadow-xs transition-shadow hover:shadow-sm">
                      <Illustration className="h-14 w-14" />
                      <span className="text-xs font-semibold text-[#111827]">
                        {label}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Database Statistics Strip */}
      <section className="border-y border-[#E5E7EB] bg-[#F8FAFC] px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#111827]">
                Live Platform Activity
              </h2>
              <p className="text-xs text-[#64748B]">
                {stats?.source === 'database'
                  ? 'Real-time counts from the BackToYou Supabase database.'
                  : 'Connect Supabase in .env to display live database counts.'}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadStats()}
              disabled={loading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </Button>
          </div>

          {loading ? (
            <LoadingIndicator label="Checking database statistics…" />
          ) : error ? (
            <ErrorState
              title="Could not load platform statistics"
              description={error}
              onRetry={() => void loadStats()}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {statItems.map((item) => (
                <Card key={item.label} padding="sm" className="bg-white">
                  <p className="text-xs font-medium text-[#64748B]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-[#111827]">
                    {item.value}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2 – HOW IT WORKS */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="emerald">How It Works</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Getting Your Belongings Back Is Simple
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map(({ number, title, description, Icon }) => (
            <motion.div
              key={number}
              whileHover={reducedMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.16 }}
              className="h-full"
            >
              <Card className="flex h-full flex-col justify-between p-5 transition-colors hover:border-[#059669]/45 hover:shadow-md">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#059669]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold tracking-wider text-[#059669]">
                      {number}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#111827]">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                    {description}
                  </p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 3 – EXPLORE CATEGORIES */}
      <section className="border-t border-[#E5E7EB] bg-[#F8FAFC] px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="emerald">Explore Categories</Badge>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
              What Are You Looking For?
            </h2>
            <p className="mt-2 text-sm text-[#64748B] sm:text-base">
              Browse common items reported by our community.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-5">
            {EXPLORE_CATEGORIES.map(({ id, label, Illustration, Icon }) => (
              <Link
                key={id}
                to={`/report/lost?category=${encodeURIComponent(id)}`}
                className="group block focus-visible:outline-none"
              >
                <motion.div
                  whileHover={reducedMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.14 }}
                  className="h-full"
                >
                  <Card
                    padding="sm"
                    className="flex h-full flex-col items-center justify-center gap-3 bg-white p-4 text-center transition-all group-hover:border-[#059669] group-hover:shadow-md group-focus-visible:ring-2 group-focus-visible:ring-[#059669]"
                  >
                    {Illustration ? (
                      <Illustration className="h-14 w-14" />
                    ) : Icon ? (
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0FDF4] text-[#059669] transition-colors group-hover:bg-[#D1FAE5]">
                        <Icon className="h-6 w-6" aria-hidden={true} />
                      </span>
                    ) : null}

                    <span className="text-sm font-semibold text-[#111827] group-hover:text-[#047857]">
                      {label}
                    </span>
                  </Card>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 – WHY BACKTOYOU? */}
      <section
        id="about"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20"
      >
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="emerald">Why BackToYou?</Badge>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            More Than Just Lost and Found
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {WHY_FEATURES.map(({ title, description, Icon }) => (
            <Card key={title} className="flex items-start gap-4 p-5 sm:p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#059669] border border-[#D1FAE5]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-base font-semibold text-[#111827]">
                  {title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                  {description}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* SECTION 5 – TRUST SECTION */}
      <section className="border-t border-[#E5E7EB] bg-[#F8FAFC] px-4 py-14 sm:px-6 md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Every Item Has a Way Home.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B] sm:text-base">
            Whether you lost something valuable or found something that belongs
            to someone else, BackToYou helps make the connection.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/report/lost" className="w-full sm:w-auto">
              <Button size="lg" fullWidth>
                <SearchX className="h-4 w-4" aria-hidden="true" />
                Report Lost Item
              </Button>
            </Link>
            <Link to="/select?intent=found" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" fullWidth>
                <SearchCheck className="h-4 w-4" aria-hidden="true" />
                Report Found Item
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 6 – FINAL CTA */}
      <section className="px-4 py-14 sm:px-6 md:py-20">
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#D1FAE5] bg-[#F0FDF4] px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Ready to Bring Something Back?
          </h2>
          <p className="mt-2.5 text-sm text-[#64748B] sm:text-base">
            Start your recovery journey with BackToYou.
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/auth?mode=signup">
              <Button size="lg" className="px-7">
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
