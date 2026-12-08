import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '../assets/BrandLogo';
import { Button, Card, Input } from '../components';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  isSupabaseConfigured,
  missingSupabaseEnvVars,
  supabase,
} from '../services/supabaseClient';

type AuthMode = 'login' | 'signup' | 'forgot';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isDemoMode } = useAppContext();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const initialMode: AuthMode =
    searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState<AuthMode>(initialMode);

  useEffect(() => {
    const param = searchParams.get('mode');
    if (param === 'signup') setMode('signup');
    else if (param === 'login') setMode('login');
  }, [searchParams]);

  // Shared fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formBanner, setFormBanner] = useState<{
    type: 'error' | 'info' | 'success';
    message: string;
    canResend?: boolean;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrors({});
    setFormBanner(null);
    if (nextMode === 'login' || nextMode === 'signup') {
      setSearchParams({ mode: nextMode }, { replace: true });
    }
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (mode === 'forgot') {
      setErrors(nextErrors);
      return Object.keys(nextErrors).length === 0;
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        nextErrors.fullName = 'Full name is required.';
      }
      const digits = phone.replace(/\D/g, '');
      if (!phone.trim()) {
        nextErrors.phone = 'Phone number is required.';
      } else if (digits.length < 7 || digits.length > 15) {
        nextErrors.phone = 'Enter a valid phone number (7–15 digits).';
      }
      if (!confirmPassword) {
        nextErrors.confirmPassword = 'Please confirm your password.';
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormBanner(null);

    if (!validate()) return;

    if (!isSupabaseConfigured || !supabase) {
      const missingText = missingSupabaseEnvVars.join(' and ');
      setFormBanner({
        type: 'error',
        message: `Supabase Authentication is missing ${missingText} in .env. Add ${missingText} and restart the dev server to enable real login and account creation.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          const needsConfirm = error.message
            .toLowerCase()
            .includes('email not confirmed');
          setFormBanner({
            type: 'error',
            message: needsConfirm
              ? 'Email not confirmed yet. Check your inbox/spam for the confirmation link, or disable "Confirm email" in Supabase Authentication settings.'
              : error.message,
            canResend: needsConfirm,
          });
          return;
        }
        showToast({
          type: 'success',
          title: 'Signed in',
          description: 'Welcome back to BackToYou.',
        });
        navigate('/dashboard');
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
          },
        });
        if (error) {
          setFormBanner({ type: 'error', message: error.message });
          return;
        }
        if (data.user && data.session) {
          await supabase.from('profiles').upsert({
            id: data.user.id,
            full_name: fullName.trim(),
            email: email.trim(),
          });
        }
        setFormBanner({
          type: 'success',
          message: data.session
            ? 'Account created and signed in.'
            : 'Account created! Please check your email to confirm your address before logging in.',
        });
        if (data.session) {
          showToast({
            type: 'success',
            title: 'Account created',
            description: 'Your BackToYou account is ready.',
          });
          navigate('/dashboard');
        }
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/auth?mode=login`,
          }
        );
        if (error) {
          setFormBanner({ type: 'error', message: error.message });
          return;
        }
        setFormBanner({
          type: 'success',
          message:
            'If an account exists for that email, a password reset link has been sent.',
        });
      }
    } catch (err) {
      setFormBanner({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Authentication request failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#F0FDF4] px-4 py-10 sm:px-6">
      {/* Subtle Light Emerald Decorative Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-28 h-80 w-80 rounded-full bg-[#D1FAE5]/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-28 h-80 w-80 rounded-full bg-[#D1FAE5]/80 blur-3xl"
      />

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="relative z-10 w-full max-w-[460px]"
      >
        <div className="mb-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#047857] transition-colors hover:text-[#059669]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>

          {isDemoMode ? (
            <span className="rounded-full border border-[#D1FAE5] bg-white px-2.5 py-0.5 text-xs font-medium text-[#047857]">
              Auth Needs .env
            </span>
          ) : null}
        </div>

        <Card className="border-[#E5E7EB] bg-white p-6 shadow-lg sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <BrandLogo size="md" showText={false} />
            <h1 className="mt-3 text-xl font-bold text-[#111827]">
              {mode === 'login'
                ? 'Welcome back to BackToYou'
                : mode === 'signup'
                  ? 'Create your BackToYou account'
                  : 'Reset your password'}
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              {mode === 'login'
                ? 'Sign in to manage your lost and found reports.'
                : mode === 'signup'
                  ? 'Join BackToYou to report or return lost belongings.'
                  : 'Enter your email address to receive a reset link.'}
            </p>
          </div>

          {formBanner ? (
            <div
              role="alert"
              className={
                formBanner.type === 'success'
                  ? 'mb-4 flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs text-[#16A34A]'
                  : 'mb-4 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#DC2626]'
              }
            >
              {formBanner.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div className="flex-1 space-y-2">
                <span className="block leading-relaxed">
                  {formBanner.message}
                </span>
                {formBanner.canResend ? (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={async () => {
                      if (!supabase || !email.trim()) return;
                      setResending(true);
                      try {
                        const { error: resendErr } =
                          await supabase.auth.resend({
                            type: 'signup',
                            email: email.trim(),
                          });
                        if (resendErr) {
                          showToast({
                            type: 'error',
                            title: 'Resend failed',
                            description: resendErr.message,
                          });
                        } else {
                          showToast({
                            type: 'success',
                            title: 'Confirmation email sent',
                            description: `Check ${email.trim()} for your verification link.`,
                          });
                        }
                      } finally {
                        setResending(false);
                      }
                    }}
                    className="font-semibold underline underline-offset-2 hover:opacity-80 disabled:opacity-50 cursor-pointer"
                  >
                    {resending
                      ? 'Sending confirmation email…'
                      : 'Resend confirmation email'}
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'signup' ? (
              <Input
                label="Full Name"
                placeholder="Alex Johnson"
                leftIcon={<User className="h-4 w-4" />}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                error={errors.fullName}
                autoComplete="name"
                required
              />
            ) : null}

            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              leftIcon={<Mail className="h-4 w-4" />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              autoComplete="email"
              required
            />

            {mode === 'signup' ? (
              <Input
                label="Phone Number"
                type="tel"
                placeholder="+1 555 234 5678"
                leftIcon={<Phone className="h-4 w-4" />}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={errors.phone}
                autoComplete="tel"
                required
              />
            ) : null}

            {mode !== 'forgot' ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-[#111827]"
                  >
                    Password <span className="text-[#DC2626]">*</span>
                  </label>

                  {mode === 'login' ? (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-[#059669] hover:text-[#047857] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  ) : null}
                </div>

                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3 text-[#64748B]">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    className={
                      errors.password
                        ? 'h-10 w-full rounded-lg border border-[#DC2626] bg-white pr-10 pl-9 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:ring-2 focus:ring-[#DC2626]/20 focus:outline-none'
                        : 'h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pr-10 pl-9 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 focus:outline-none'
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 rounded p-1 text-[#64748B] hover:text-[#111827] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {errors.password ? (
                  <p className="text-xs font-medium text-[#DC2626]">
                    {errors.password}
                  </p>
                ) : null}
              </div>
            ) : null}

            {mode === 'signup' ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-sm font-medium text-[#111827]"
                >
                  Confirm Password <span className="text-[#DC2626]">*</span>
                </label>

                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3 text-[#64748B]">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    className={
                      errors.confirmPassword
                        ? 'h-10 w-full rounded-lg border border-[#DC2626] bg-white pr-10 pl-9 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:ring-2 focus:ring-[#DC2626]/20 focus:outline-none'
                        : 'h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pr-10 pl-9 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 focus:outline-none'
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                    className="absolute right-2.5 rounded p-1 text-[#64748B] hover:text-[#111827] cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {errors.confirmPassword ? (
                  <p className="text-xs font-medium text-[#DC2626]">
                    {errors.confirmPassword}
                  </p>
                ) : null}
              </div>
            ) : null}

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={submitting}
              loadingText={
                mode === 'login'
                  ? 'Logging in…'
                  : mode === 'signup'
                    ? 'Creating account…'
                    : 'Sending reset link…'
              }
            >
              {mode === 'login'
                ? 'Login'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
            </Button>
          </form>

          <div className="mt-6 border-t border-[#E5E7EB] pt-4 text-center text-sm text-[#64748B]">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-semibold text-[#059669] hover:text-[#047857] cursor-pointer"
                >
                  Sign up
                </button>
              </>
            ) : mode === 'signup' ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#059669] hover:text-[#047857] cursor-pointer"
                >
                  Login
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-semibold text-[#059669] hover:text-[#047857] cursor-pointer"
              >
                Back to Login
              </button>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
