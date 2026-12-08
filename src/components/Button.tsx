import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-[#059669] text-white border border-transparent shadow-sm hover:bg-[#047857] focus-visible:ring-[#059669]',
  secondary:
    'bg-[#F0FDF4] text-[#047857] border border-[#D1FAE5] hover:bg-[#D1FAE5]/70 focus-visible:ring-[#059669]',
  outline:
    'bg-white text-[#111827] border border-[#E5E7EB] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] focus-visible:ring-[#059669]',
  ghost:
    'bg-transparent text-[#64748B] border border-transparent hover:bg-[#F8FAFC] hover:text-[#111827] focus-visible:ring-[#059669]',
  danger:
    'bg-[#DC2626] text-white border border-transparent shadow-sm hover:bg-[#B91C1C] focus-visible:ring-[#DC2626]',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-9 px-3.5 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

/**
 * Reusable SaaS button with White + Emerald variants, loading indicator, and accessible focus ring.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  disabled = false,
  fullWidth = false,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        isDisabled ? 'cursor-not-allowed opacity-55 active:scale-100' : 'cursor-pointer',
        className
      )}
      {...rest}
    >
      {loading ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
