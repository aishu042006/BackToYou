import { BrandLogo } from '../assets/BrandLogo';
import { cn } from '../utils/cn';
import { Card } from './Card';

export interface LoadingIndicatorProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showBrand?: boolean;
}

const SPINNER_SIZES: Record<NonNullable<LoadingIndicatorProps['size']>, string> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-7 w-7 border-[2.5px]',
  lg: 'h-10 w-10 border-[3px]',
};

export function Spinner({
  size = 'md',
  className,
}: {
  size?: LoadingIndicatorProps['size'];
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block animate-spin rounded-full border-[#059669] border-t-transparent',
        SPINNER_SIZES[size],
        className
      )}
    />
  );
}

export function LoadingIndicator({
  label = 'Loading…',
  size = 'md',
  className,
  showBrand = true,
}: LoadingIndicatorProps) {
  return (
    <Card
      className={cn(
        'flex min-h-[220px] flex-col items-center justify-center gap-3 text-center',
        className
      )}
    >
      {showBrand ? <BrandLogo size="md" showText={false} /> : null}
      <Spinner size={size} />
      <p className="text-sm font-medium text-[#64748B]">{label}</p>
    </Card>
  );
}

export function LoadingScreen({
  label = 'Loading BackToYou…',
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-white px-4 text-center">
      <BrandLogo size="lg" showTagline />
      <Spinner size="md" />
      <p className="text-sm font-medium text-[#64748B]">{label}</p>
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <Card className={cn('space-y-3', className)}>
      <div className="h-4 w-1/3 animate-pulse rounded bg-[#E5E7EB]" />
      <div className="h-3 w-full animate-pulse rounded bg-[#F1F5F9]" />
      <div className="h-3 w-2/3 animate-pulse rounded bg-[#F1F5F9]" />
    </Card>
  );
}
