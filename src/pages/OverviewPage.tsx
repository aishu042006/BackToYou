import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SPECIALIZED_AGENTS } from '../agents/registry';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Modal,
  ScreenState,
  Select,
  Textarea,
} from '../components';
import { useAppContext } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { ScreenStatus } from '../types/navigation';
import { cn } from '../utils/cn';
import { MAIN_NAV_ITEMS } from '../utils/navigation';

const STATE_OPTIONS: ScreenStatus[] = ['ready', 'loading', 'empty', 'error'];

export function OverviewPage() {
  const { isDemoMode, isSupabaseConfigured } = useAppContext();
  const { showToast } = useToast();

  const [screenStatus, setScreenStatus] = useState<ScreenStatus>('ready');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [sampleTitle, setSampleTitle] = useState('');
  const [sampleCategory, setSampleCategory] = useState('Keys');
  const [sampleNotes, setSampleNotes] = useState('');
  const [sampleError, setSampleError] = useState('');

  const handleSampleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!sampleTitle.trim()) {
      setSampleError('Please enter an item title to test validation.');
      return;
    }
    setSampleError('');
    setModalOpen(false);
    showToast({
      type: 'success',
      title: 'Form validation passed',
      description: `Verified "${sampleTitle.trim()}" (${sampleCategory}) using reusable form controls.`,
    });
    setSampleTitle('');
    setSampleNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
              Platform Foundation
            </h1>
            <Badge variant="emerald">Prompt 01</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            Your item comes back to you. Core White + Emerald design system,
            architecture, and database schema are ready.
          </p>
        </div>

        <div
          role="group"
          aria-label="Screen state preview"
          className="inline-flex flex-wrap gap-1 rounded-lg border border-[#E5E7EB] bg-white p-1 self-start"
        >
          {STATE_OPTIONS.map((state) => (
            <button
              key={state}
              type="button"
              onClick={() => setScreenStatus(state)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer',
                screenStatus === state
                  ? 'bg-[#059669] text-white'
                  : 'text-[#64748B] hover:text-[#111827]'
              )}
            >
              {state}
            </button>
          ))}
        </div>
      </div>

      <ScreenState
        status={screenStatus}
        loadingLabel="Loading BackToYou foundation status…"
        emptyTitle="No active reports yet"
        emptyDescription="Reporting flows and database records will populate here in upcoming phases."
        emptyActionLabel="Return to Overview"
        onEmptyAction={() => setScreenStatus('ready')}
        errorTitle="Simulated connection error"
        errorDescription="This demonstrates the standard error boundary state with retry handling."
        onRetry={() => setScreenStatus('ready')}
      >
        {/* Architecture Readiness Summary */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#059669]">
                <Database className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={isSupabaseConfigured ? 'success' : 'warning'}>
                {isSupabaseConfigured ? 'Connected' : 'Demo Mode'}
              </Badge>
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[#111827]">
              Supabase Schema & RLS
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              11 tables with UUIDs, foreign keys, indexes, and row-level
              security policies defined in{' '}
              <code className="rounded bg-[#F8FAFC] px-1 py-0.5 text-[#111827]">
                001_initial_schema.sql
              </code>
              .
            </p>
          </Card>

          <Card>
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#059669]">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant="neutral">6 Registered</Badge>
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[#111827]">
              Multi-Agent Registry
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              Vision, Privacy, Matching, Verification, Notification, and
              Handover agent contracts scaffolded in{' '}
              <code className="rounded bg-[#F8FAFC] px-1 py-0.5 text-[#111827]">
                src/agents/
              </code>
              .
            </p>
          </Card>

          <Card className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#059669]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <Badge variant={isDemoMode ? 'warning' : 'success'}>
                {isDemoMode ? 'Safe Fallback' : 'Live Env'}
              </Badge>
            </div>
            <h2 className="mt-3 text-sm font-semibold text-[#111827]">
              Environment & Security
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              No hardcoded secrets. Client safely falls back to demo mode when{' '}
              <code className="rounded bg-[#F8FAFC] px-1 py-0.5 text-[#111827]">
                .env
              </code>{' '}
              credentials are absent.
            </p>
          </Card>
        </div>

        {/* Reusable UI Controls Verification */}
        <Card className="mt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                <h2 className="text-base font-semibold text-[#111827]">
                  Reusable UI Primitives Check
                </h2>
              </div>
              <p className="mt-1 text-sm text-[#64748B]">
                Verify modals, confirmation dialogs, form validation, and toast
                notifications.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => setModalOpen(true)}>
                Open Form Modal
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmOpen(true)}
              >
                Open Confirm Dialog
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  showToast({
                    type: 'info',
                    title: 'Notification system ready',
                    description:
                      'Toast alerts work across desktop and mobile viewports.',
                  })
                }
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                Test Toast
              </Button>
            </div>
          </div>
        </Card>

        {/* Agent Contracts Overview */}
        <Card className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#111827]">
                Registered Agent Architecture
              </h2>
              <p className="text-sm text-[#64748B]">
                All six specialized agents are currently idle until Phase 5
                integration.
              </p>
            </div>
            <Badge variant="neutral">Status: Idle</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SPECIALIZED_AGENTS.map((agent) => (
              <div
                key={agent.id}
                className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#059669]">
                    AGENT {agent.order}
                  </span>
                  <Badge variant="neutral">{agent.status}</Badge>
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-[#111827]">
                  {agent.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                  {agent.role}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Navigation Routes Directory */}
        <div className="mt-6">
          <h2 className="mb-3 text-base font-semibold text-[#111827]">
            Navigation Routes
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MAIN_NAV_ITEMS.filter((item) => item.path !== '/').map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.id} to={item.path} className="block group">
                  <Card hoverable padding="sm" className="h-full">
                    <div className="flex items-center justify-between">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#059669]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:text-[#059669]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-[#111827]">
                      {item.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                      {item.description}
                    </p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </ScreenState>

      {/* Reusable Form Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Test Reusable Form Controls"
        description="Validates Input, Select, and Textarea components in the White + Emerald theme."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="foundation-sample-form">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Validate & Submit
            </Button>
          </>
        }
      >
        <form
          id="foundation-sample-form"
          onSubmit={handleSampleSubmit}
          className="space-y-4"
        >
          <Input
            label="Item Title"
            placeholder="e.g., Silver House Keychain"
            value={sampleTitle}
            onChange={(e) => {
              setSampleTitle(e.target.value);
              if (sampleError) setSampleError('');
            }}
            error={sampleError}
            required
          />

          <Select
            label="Category"
            value={sampleCategory}
            onChange={(e) => setSampleCategory(e.target.value)}
          >
            <option value="Keys">Keys</option>
            <option value="Electronics">Electronics</option>
            <option value="Wallets and Purses">Wallets and Purses</option>
            <option value="Bags and Backpacks">Bags and Backpacks</option>
          </Select>

          <Textarea
            label="Notes"
            placeholder="Optional distinguishing characteristics"
            value={sampleNotes}
            onChange={(e) => setSampleNotes(e.target.value)}
          />
        </form>
      </Modal>

      {/* Reusable Confirmation Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          showToast({
            type: 'warning',
            title: 'Confirmation recorded',
            description: 'ConfirmDialog callback executed cleanly.',
          });
        }}
        title="Confirm Foundation Action"
        description="This reusable confirmation dialog is ready for report closing, claim reviews, and item deletions."
        confirmLabel="Yes, Confirm"
      />
    </div>
  );
}
