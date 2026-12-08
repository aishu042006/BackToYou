import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../utils/cn';

export type ToastType = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastMessage, 'id'> & { durationMs?: number }) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const STYLE_MAP: Record<
  ToastType,
  { border: string; iconBg: string; iconColor: string; Icon: typeof Info }
> = {
  success: {
    border: 'border-[#16A34A]/30',
    iconBg: 'bg-[#F0FDF4]',
    iconColor: 'text-[#16A34A]',
    Icon: CheckCircle2,
  },
  info: {
    border: 'border-[#059669]/30',
    iconBg: 'bg-[#F0FDF4]',
    iconColor: 'text-[#059669]',
    Icon: Info,
  },
  warning: {
    border: 'border-[#F59E0B]/40',
    iconBg: 'bg-[#FFFBEB]',
    iconColor: 'text-[#F59E0B]',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-[#DC2626]/30',
    iconBg: 'bg-[#FEF2F2]',
    iconColor: 'text-[#DC2626]',
    Icon: AlertCircle,
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      title,
      description,
      type,
      durationMs = 4000,
    }: Omit<ToastMessage, 'id'> & { durationMs?: number }) => {
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      setToasts((prev) => [...prev, { id, title, description, type }]);

      if (durationMs > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, durationMs);
      }
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 md:bottom-5"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const cfg = STYLE_MAP[toast.type];
            const Icon = cfg.Icon;

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                role="status"
                className={cn(
                  'pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg',
                  cfg.border
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                    cfg.iconBg,
                    cfg.iconColor
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#111827]">
                    {toast.title}
                  </p>
                  {toast.description ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">
                      {toast.description}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 rounded-md p-1 text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#111827] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
