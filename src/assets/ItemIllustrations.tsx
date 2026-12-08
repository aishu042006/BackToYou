import { cn } from '../utils/cn';

interface IllustrationProps {
  className?: string;
}

export function KeysIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-14 w-14', className)}
    >
      <circle cx="40" cy="40" r="36" fill="#F0FDF4" />
      {/* Keyring */}
      <circle
        cx="29"
        cy="29"
        r="10"
        stroke="#059669"
        strokeWidth="3.5"
        fill="#D1FAE5"
      />
      <circle cx="29" cy="29" r="4" fill="#FFFFFF" />
      {/* Key 1 (Brass/Gold-toned metal) */}
      <path
        d="M36 36L56 56"
        stroke="#B45309"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M49 49L53 45M53 53L57 49"
        stroke="#B45309"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Key 2 (Slate steel) */}
      <path
        d="M32 38L44 58"
        stroke="#475569"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M41 53L45 50.5"
        stroke="#475569"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PhoneIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-14 w-14', className)}
    >
      <circle cx="40" cy="40" r="36" fill="#F0FDF4" />
      <rect
        x="24"
        y="14"
        width="32"
        height="52"
        rx="6"
        fill="#1E293B"
      />
      <rect
        x="26.5"
        y="18.5"
        width="27"
        height="42"
        rx="3.5"
        fill="#FFFFFF"
      />
      {/* Screen Emerald Accent */}
      <rect
        x="30"
        y="24"
        width="20"
        height="14"
        rx="3"
        fill="#D1FAE5"
      />
      <circle cx="40" cy="31" r="3.5" fill="#059669" />
      <rect x="30" y="42" width="20" height="3" rx="1.5" fill="#E2E8F0" />
      <rect x="33" y="48" width="14" height="3" rx="1.5" fill="#E2E8F0" />
      <rect x="36" y="15.8" width="8" height="1.4" rx="0.7" fill="#64748B" />
      <rect x="35" y="62.5" width="10" height="1.5" rx="0.75" fill="#64748B" />
    </svg>
  );
}

export function WatchIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-14 w-14', className)}
    >
      <circle cx="40" cy="40" r="36" fill="#F0FDF4" />
      {/* Strap */}
      <rect x="32" y="13" width="16" height="54" rx="4" fill="#334155" />
      {/* Bezel */}
      <circle cx="40" cy="40" r="15.5" fill="#059669" />
      <circle cx="40" cy="40" r="12.5" fill="#FFFFFF" />
      {/* Crown */}
      <rect x="55" y="37" width="3.5" height="6" rx="1.2" fill="#047857" />
      {/* Hands */}
      <path
        d="M40 31.5V40L45.5 43.5"
        stroke="#111827"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="40" r="1.8" fill="#059669" />
    </svg>
  );
}

export function JewelleryIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-14 w-14', className)}
    >
      <circle cx="40" cy="40" r="36" fill="#F0FDF4" />
      {/* Gold Ring Band */}
      <circle
        cx="40"
        cy="45"
        r="15"
        stroke="#D97706"
        strokeWidth="5"
        fill="none"
      />
      <circle
        cx="40"
        cy="45"
        r="15"
        stroke="#FBBF24"
        strokeWidth="2"
        fill="none"
      />
      {/* Emerald Gem */}
      <path
        d="M40 19L47 26L40 33L33 26L40 19Z"
        fill="#059669"
        stroke="#047857"
        strokeWidth="1.5"
      />
      <path d="M40 21.5L44 26L40 30.5L36 26L40 21.5Z" fill="#34D399" />
      {/* Sparkles */}
      <path
        d="M22 25V29M20 27H24M58 23V27M56 25H60"
        stroke="#F59E0B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WalletIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-14 w-14', className)}
    >
      <circle cx="40" cy="40" r="36" fill="#F0FDF4" />
      {/* Card peeking out */}
      <rect x="24" y="21" width="26" height="16" rx="3" fill="#059669" />
      <rect x="27" y="25" width="8" height="4" rx="1" fill="#D1FAE5" />
      {/* Wallet Body */}
      <rect x="18" y="27" width="44" height="31" rx="5.5" fill="#78350F" />
      <rect
        x="21"
        y="30"
        width="38"
        height="25"
        rx="3.5"
        stroke="#B45309"
        strokeDasharray="2.5 2.5"
        strokeWidth="1.2"
      />
      {/* Clasp */}
      <rect x="46" y="37" width="16" height="11" rx="3" fill="#92400E" />
      <circle cx="52" cy="42.5" r="2.2" fill="#FDE68A" />
    </svg>
  );
}

export function BagIllustration({ className }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('h-14 w-14', className)}
    >
      <circle cx="40" cy="40" r="36" fill="#F0FDF4" />
      {/* Top Handle */}
      <path
        d="M34 22V19C34 16.7909 35.7909 15 38 15H42C44.2091 15 46 16.7909 46 19V22"
        stroke="#047857"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Main Pack */}
      <rect x="23" y="21" width="34" height="41" rx="9" fill="#059669" />
      {/* Flap / Top Pocket */}
      <path
        d="M23 30C23 25.0294 27.0294 21 32 21H48C52.9706 21 57 25.0294 57 30V35H23V30Z"
        fill="#047857"
      />
      {/* Front Pocket */}
      <rect x="28" y="40" width="24" height="16" rx="4" fill="#D1FAE5" />
      <rect x="35" y="44" width="10" height="2.2" rx="1.1" fill="#059669" />
    </svg>
  );
}
