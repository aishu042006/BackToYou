import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface BadgeProps {
  children: ReactNode;
  variant?: 'emerald' | 'neutral' | 'success' | 'warning' | 'error';
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  emerald: 'bg-[#D1FAE5]/70 text-[#047857] border-[#A7F3D0]',
  neutral: 'bg-[#F8FAFC] text-[#64748B] border-[#E5E7EB]',
  success: 'bg-[#F0FDF4] text-[#16A34A] border-[#BBF7D0]',
  warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  error: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
};

export function Badge({
  children,
  variant = 'neutral',
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
