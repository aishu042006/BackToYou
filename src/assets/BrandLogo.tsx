import { cn } from '../utils/cn';

export interface BrandLogoProps {
  showText?: boolean;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ICON_SIZES: Record<NonNullable<BrandLogoProps['size']>, number> = {
  sm: 32,
  md: 38,
  lg: 46,
};

/**
 * Custom BackToYou brand logo: a circular emerald return arrow (#059669)
 * with an integrated location pin on a soft emerald disc (#D1FAE5).
 */
export function BrandLogo({
  showText = true,
  showTagline = false,
  size = 'md',
  className,
}: BrandLogoProps) {
  const px = ICON_SIZES[size];

  return (
    <div className={cn('inline-flex items-center gap-2.5 min-w-0', className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Secondary soft emerald disc */}
        <circle cx="20" cy="20" r="19" fill="#D1FAE5" />
        {/* Circular emerald return arrow */}
        <path
          d="M12.2 30.4A13 13 0 1 0 10.8 10.8"
          stroke="#059669"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M15.8 10.4L10.8 10.8L10.4 15.8"
          stroke="#059669"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Integrated small location pin */}
        <path
          d="M20 12.5C17.515 12.5 15.5 14.48 15.5 16.92C15.5 20.1 20 25.5 20 25.5C20 25.5 24.5 20.1 24.5 16.92C24.5 14.48 22.485 12.5 20 12.5Z"
          fill="#059669"
        />
        <circle cx="20" cy="17" r="1.75" fill="#FFFFFF" />
      </svg>

      {showText ? (
        <div className="min-w-0">
          <span className="block truncate text-base font-extrabold tracking-tight text-[#111827]">
            BackToYou
          </span>
          {showTagline ? (
            <span className="block truncate text-[11px] font-medium text-[#64748B]">
              Your item comes back to you.
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
