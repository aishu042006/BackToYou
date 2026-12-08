import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  surface?: 'white' | 'subtle' | 'soft-emerald';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

const SURFACE_CLASSES: Record<NonNullable<CardProps['surface']>, string> = {
  white: 'bg-white border-[#E5E7EB]',
  subtle: 'bg-[#F8FAFC] border-[#E5E7EB]',
  'soft-emerald': 'bg-[#F0FDF4] border-[#D1FAE5]',
};

const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  children,
  surface = 'white',
  padding = 'md',
  hoverable = false,
  className,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border shadow-[0_1px_2px_rgba(17,24,39,0.04)] transition-all duration-150',
        SURFACE_CLASSES[surface],
        PADDING_CLASSES[padding],
        hoverable && 'hover:border-[#059669]/40 hover:shadow-md',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
