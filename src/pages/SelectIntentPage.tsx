import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BagIllustration,
  KeysIllustration,
  PhoneIllustration,
  WalletIllustration,
} from '../assets/ItemIllustrations';
import { Badge, Button, Card, Modal } from '../components';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { cn } from '../utils/cn';

export function SelectIntentPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const initialIntent = searchParams.get('intent');
  const [selectedCard, setSelectedCard] = useState<'lost' | 'found' | null>(
    initialIntent === 'lost' || initialIntent === 'found' ? initialIntent : null
  );
  const [foundModalOpen, setFoundModalOpen] = useState(false);

  const handleSelectLost = () => {
    setSelectedCard('lost');
    navigate('/report/lost');
  };

  const handleSelectFound = () => {
    setSelectedCard('found');
    setFoundModalOpen(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-16">
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] transition-colors hover:text-[#059669]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>

        <div className="mt-4 text-center">
          <Badge variant="emerald">Step 1 · Select Action</Badge>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            What would you like to do today?
          </h1>
          <p className="mt-2 text-sm text-[#64748B] sm:text-base">
            Choose whether you are searching for a misplaced item or helping
            return something you found.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Card 1: I Lost Something */}
        <motion.div
          whileHover={reducedMotion ? undefined : { y: -4 }}
          transition={{ duration: 0.18 }}
          className="h-full"
        >
          <Card
            onClick={handleSelectLost}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelectLost();
              }
            }}
            className={cn(
              'flex h-full cursor-pointer flex-col justify-between p-6 transition-all duration-200 hover:border-[#059669] hover:shadow-md sm:p-7',
              selectedCard === 'lost'
                ? 'border-[#059669] ring-2 ring-[#059669]/20 bg-[#F0FDF4]/35'
                : 'border-[#E5E7EB]'
            )}
          >
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center -space-x-2">
                  <KeysIllustration className="h-14 w-14 rounded-full border-2 border-white shadow-xs" />
                  <PhoneIllustration className="h-14 w-14 rounded-full border-2 border-white shadow-xs" />
                </div>
                {selectedCard === 'lost' ? (
                  <CheckCircle2
                    className="h-5 w-5 text-[#059669]"
                    aria-hidden="true"
                  />
                ) : null}
              </div>

              <h2 className="text-xl font-bold text-[#111827]">
                I Lost Something
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                I am looking for an item I misplaced.
              </p>
            </div>

            <div className="mt-6 pt-2">
              <Button
                fullWidth
                size="lg"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectLost();
                }}
              >
                I Lost Something
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Card 2: I Found Something */}
        <motion.div
          whileHover={reducedMotion ? undefined : { y: -4 }}
          transition={{ duration: 0.18 }}
          className="h-full"
        >
          <Card
            onClick={handleSelectFound}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSelectFound();
              }
            }}
            className={cn(
              'flex h-full cursor-pointer flex-col justify-between p-6 transition-all duration-200 hover:border-[#059669] hover:shadow-md sm:p-7',
              selectedCard === 'found'
                ? 'border-[#059669] ring-2 ring-[#059669]/20 bg-[#F0FDF4]/35'
                : 'border-[#E5E7EB]'
            )}
          >
            <div>
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center -space-x-2">
                  <WalletIllustration className="h-14 w-14 rounded-full border-2 border-white shadow-xs" />
                  <BagIllustration className="h-14 w-14 rounded-full border-2 border-white shadow-xs" />
                </div>
                {selectedCard === 'found' ? (
                  <CheckCircle2
                    className="h-5 w-5 text-[#059669]"
                    aria-hidden="true"
                  />
                ) : null}
              </div>

              <h2 className="text-xl font-bold text-[#111827]">
                I Found Something
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                I found something and want to return it.
              </p>
            </div>

            <div className="mt-6 pt-2">
              <Button
                fullWidth
                size="lg"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSelectFound();
                }}
              >
                I Found Something
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Honest Next-Step Dialog for Found Item Flow */}
      <Modal
        open={foundModalOpen}
        onClose={() => setFoundModalOpen(false)}
        title="Found Item Flow Scheduled Next"
        description="Current build scope stops after Lost Item initial details (Screen 4)."
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setFoundModalOpen(false)}
            >
              Stay Here
            </Button>
            <Button
              onClick={() => {
                setFoundModalOpen(false);
                navigate('/report/lost');
              }}
            >
              Open Lost Item Form (Screen 4)
            </Button>
          </>
        }
      >
        <p className="leading-relaxed text-[#64748B]">
          The <strong>I Found Something</strong> reporting flow will be built in
          the next step once you review Screens 1–4. You can proceed to preview{' '}
          <strong>Screen 4: Lost Item Reporting</strong> right now.
        </p>
      </Modal>
    </div>
  );
}
