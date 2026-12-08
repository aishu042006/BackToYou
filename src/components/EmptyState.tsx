import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Card className="flex min-h-[240px] flex-col items-center justify-center gap-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D1FAE5] bg-[#F0FDF4] text-[#059669]">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-base font-semibold text-[#111827]">{title}</h3>
        <p className="text-sm text-[#64748B]">{description}</p>
      </div>
      {actionLabel && onAction ? (
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </Card>
  );
}
