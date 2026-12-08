import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, ScreenState } from '../components';
import type { ScreenStatus } from '../types/navigation';
import { cn } from '../utils/cn';

export interface SectionFoundationPageProps {
  title: string;
  description: string;
  plannedPrompt: string;
  emptyTitle: string;
  emptyDescription: string;
}

const STATE_OPTIONS: ScreenStatus[] = ['ready', 'loading', 'empty', 'error'];

/**
 * Clean foundation shell for each main navigation route prior to its dedicated build prompt.
 */
export function SectionFoundationPage({
  title,
  description,
  plannedPrompt,
  emptyTitle,
  emptyDescription,
}: SectionFoundationPageProps) {
  const [status, setStatus] = useState<ScreenStatus>('ready');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#111827]">
              {title}
            </h1>
            <Badge variant="neutral">{plannedPrompt}</Badge>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">{description}</p>
        </div>

        <div
          role="group"
          aria-label="Screen state preview"
          className="inline-flex flex-wrap gap-1 rounded-lg border border-[#E5E7EB] bg-white p-1 self-start"
        >
          {STATE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatus(option)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer',
                status === option
                  ? 'bg-[#059669] text-white'
                  : 'text-[#64748B] hover:text-[#111827]'
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <ScreenState
        status={status}
        loadingLabel={`Loading ${title.toLowerCase()}…`}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        emptyActionLabel="Back to Ready View"
        onEmptyAction={() => setStatus('ready')}
        errorTitle={`Could not load ${title.toLowerCase()}`}
        errorDescription="Simulated error state for layout and retry verification."
        onRetry={() => setStatus('ready')}
      >
        <Card className="space-y-4">
          <div className="space-y-1.5">
            <Badge variant="emerald">Route & Layout Ready</Badge>
            <h2 className="text-base font-semibold text-[#111827]">
              {title} Module Scaffolded
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#64748B]">
              This route is wired into the BackToYou layout, responsive
              navigation, and database schema ({plannedPrompt}). Functional
              workflows for this screen will be implemented in its dedicated
              step.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link to="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Overview
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setStatus('empty')}
            >
              Preview Empty State
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStatus('loading')}
            >
              Preview Loading State
            </Button>
          </div>
        </Card>
      </ScreenState>
    </div>
  );
}
