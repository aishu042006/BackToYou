import type { ReactNode } from 'react';
import type { ScreenStatus } from '../types/navigation';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingIndicator } from './LoadingIndicator';

export interface ScreenStateProps {
  status: ScreenStatus;
  loadingLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  errorTitle?: string;
  errorDescription?: string;
  onRetry?: () => void;
  children: ReactNode;
}

export function ScreenState({
  status,
  loadingLabel = 'Loading…',
  emptyTitle = 'No data available yet',
  emptyDescription = 'Items and updates will appear here once added.',
  emptyActionLabel,
  onEmptyAction,
  errorTitle,
  errorDescription,
  onRetry,
  children,
}: ScreenStateProps) {
  if (status === 'loading') {
    return <LoadingIndicator label={loadingLabel} />;
  }
  if (status === 'empty') {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }
  if (status === 'error') {
    return (
      <ErrorState
        title={errorTitle}
        description={errorDescription}
        onRetry={onRetry}
      />
    );
  }

  return <>{children}</>;
}
