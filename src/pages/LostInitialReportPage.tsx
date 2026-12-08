import {
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type FormEvent,
} from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CupSoda,
  FileText,
  Headphones,
  Laptop,
  Package,
  Phone,
  User,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BagIllustration,
  JewelleryIllustration,
  KeysIllustration,
  PhoneIllustration,
  WalletIllustration,
  WatchIllustration,
} from '../assets/ItemIllustrations';
import { Badge, Button, Card, Input, Modal } from '../components';
import { useToast } from '../context/ToastContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { cn } from '../utils/cn';

interface CategoryOption {
  id: string;
  name: string;
  Illustration?: ComponentType<{ className?: string }>;
  Icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const ITEM_CATEGORIES: CategoryOption[] = [
  { id: 'keys', name: 'Keys', Illustration: KeysIllustration },
  { id: 'mobile-phone', name: 'Mobile Phone', Illustration: PhoneIllustration },
  { id: 'watch', name: 'Watch', Illustration: WatchIllustration },
  {
    id: 'gold-jewellery',
    name: 'Gold / Jewellery',
    Illustration: JewelleryIllustration,
  },
  { id: 'wallet', name: 'Wallet', Illustration: WalletIllustration },
  {
    id: 'bag-backpack',
    name: 'Bag / Backpack',
    Illustration: BagIllustration,
  },
  { id: 'laptop', name: 'Laptop', Icon: Laptop },
  { id: 'earphones', name: 'Earphones', Icon: Headphones },
  { id: 'documents', name: 'Documents', Icon: FileText },
  { id: 'water-bottle', name: 'Water Bottle', Icon: CupSoda },
  { id: 'books', name: 'Books', Icon: BookOpen },
  { id: 'other', name: 'Other', Icon: Package },
];

export function LostInitialReportPage() {
  const [searchParams] = useSearchParams();
  const reducedMotion = useReducedMotion();
  const { showToast } = useToast();

  const categoryFromQuery = searchParams.get('category');
  const initialCategory = ITEM_CATEGORIES.some((c) => c.id === categoryFromQuery)
    ? categoryFromQuery
    : null;

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initialCategory
  );

  useEffect(() => {
    if (
      categoryFromQuery &&
      ITEM_CATEGORIES.some((c) => c.id === categoryFromQuery)
    ) {
      setSelectedCategoryId(categoryFromQuery);
    }
  }, [categoryFromQuery]);
  const [touched, setTouched] = useState<{
    fullName?: boolean;
    phoneNumber?: boolean;
  }>({});
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);

  const phoneDigits = phoneNumber.replace(/\D/g, '');
  const isNameValid = fullName.trim().length >= 2;
  const isPhoneValid = phoneDigits.length >= 7 && phoneDigits.length <= 15;
  const isCategoryValid = Boolean(selectedCategoryId);
  const canContinue = isNameValid && isPhoneValid && isCategoryValid;

  const fullNameError =
    touched.fullName && !isNameValid
      ? 'Please enter your full name (at least 2 characters).'
      : undefined;

  const phoneError =
    touched.phoneNumber && !isPhoneValid
      ? 'Please enter a valid phone number (7–15 digits).'
      : undefined;

  const selectedCategory = useMemo(
    () =>
      ITEM_CATEGORIES.find((cat) => cat.id === selectedCategoryId) ?? null,
    [selectedCategoryId]
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setTouched({ fullName: true, phoneNumber: true });
    if (!canContinue) return;

    showToast({
      type: 'success',
      title: 'Initial details ready',
      description: `Selected ${selectedCategory?.name ?? 'item'} for ${fullName.trim()}.`,
    });
    setSummaryModalOpen(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 md:py-12">
      <div className="mb-6">
        <Link
          to="/select?intent=lost"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] transition-colors hover:text-[#059669]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Selection
        </Link>

        <div className="mt-4 space-y-2">
          <Badge variant="emerald">Lost Item Reporting · Initial Details</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Tell Us What You Lost
          </h1>
          <p className="text-sm text-[#64748B]">
            Enter your contact details and choose the item category to begin.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* Contact Details */}
        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#111827]">
            Your Contact Details
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Your phone number stays private and is never shown publicly.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              placeholder="e.g., Priya Sharma"
              leftIcon={<User className="h-4 w-4" />}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, fullName: true }))}
              error={fullNameError}
              autoComplete="name"
              required
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="e.g., +91 98765 43210"
              leftIcon={<Phone className="h-4 w-4" />}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              onBlur={() =>
                setTouched((prev) => ({ ...prev, phoneNumber: true }))
              }
              error={phoneError}
              autoComplete="tel"
              required
            />
          </div>
        </Card>

        {/* Item Categories Grid */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                Which item did you lose?
              </h2>
              <p className="text-xs text-[#64748B]">
                Select one category below.
              </p>
            </div>
            {selectedCategory ? (
              <Badge variant="emerald">Selected: {selectedCategory.name}</Badge>
            ) : null}
          </div>

          <div
            role="radiogroup"
            aria-label="Lost item categories"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            {ITEM_CATEGORIES.map((category) => {
              const isSelected = selectedCategoryId === category.id;
              const Illustration = category.Illustration;
              const Icon = category.Icon;

              return (
                <motion.button
                  key={category.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  whileHover={reducedMotion ? undefined : { y: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                  transition={{ duration: 0.14 }}
                  onClick={() => setSelectedCategoryId(category.id)}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-3 rounded-xl border bg-white p-4 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 cursor-pointer',
                    isSelected
                      ? 'border-2 border-[#059669] bg-[#F0FDF4]/60 shadow-sm ring-2 ring-[#059669]/15'
                      : 'border-[#E5E7EB] hover:border-[#059669]/50 hover:shadow-sm'
                  )}
                >
                  {isSelected ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#059669] text-white"
                    >
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  ) : null}

                  {Illustration ? (
                    <Illustration className="h-14 w-14" />
                  ) : Icon ? (
                    <span
                      className={cn(
                        'flex h-14 w-14 items-center justify-center rounded-full transition-colors',
                        isSelected
                          ? 'bg-[#D1FAE5] text-[#047857]'
                          : 'bg-[#F8FAFC] text-[#059669]'
                      )}
                    >
                      <Icon className="h-7 w-7" aria-hidden={true} />
                    </span>
                  ) : null}

                  <span
                    className={cn(
                      'text-sm font-semibold leading-tight',
                      isSelected ? 'text-[#047857]' : 'text-[#111827]'
                    )}
                  >
                    {category.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Continue Bar */}
        <div className="flex flex-col items-stretch justify-between gap-3 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-[#64748B]">
            {canContinue
              ? 'All initial details complete. Click Continue to proceed.'
              : 'Enter your name, valid phone number, and select a category to continue.'}
          </p>

          <Button
            type="submit"
            size="lg"
            disabled={!canContinue}
            className="sm:min-w-[180px]"
          >
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </form>

      {/* Initial Details Summary Modal (Flow stops here per Prompt scope) */}
      <Modal
        open={summaryModalOpen}
        onClose={() => setSummaryModalOpen(false)}
        title="Initial Details Captured"
        description="Reporting stops at this stage for your review before building the next steps."
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setSummaryModalOpen(false)}
            >
              Edit Initial Details
            </Button>
            <Link to="/">
              <Button>Back to Home</Button>
            </Link>
          </>
        }
      >
        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#64748B]">Full Name</span>
            <span className="font-semibold text-[#111827]">
              {fullName.trim()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#64748B]">Phone Number</span>
            <span className="font-semibold text-[#111827]">
              {phoneNumber.trim()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#64748B]">Category</span>
            <Badge variant="emerald">{selectedCategory?.name}</Badge>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
          Next steps (item description, location, date, photo upload, and
          private verification) will be added once you approve Screens 1–4.
        </p>
      </Modal>
    </div>
  );
}
