import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '../utils/cn';

interface BaseFieldProps {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>,
    BaseFieldProps {
  leftIcon?: ReactNode;
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    BaseFieldProps {}

export interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement>,
    BaseFieldProps {
  children: ReactNode;
}

function FieldWrapper({
  id,
  label,
  hint,
  error,
  required,
  containerClassName,
  children,
}: BaseFieldProps & {
  id: string;
  required?: boolean;
  children: ReactNode;
}) {
  const helperId = `${id}-helper`;

  return (
    <div className={cn('w-full space-y-1.5', containerClassName)}>
      {label ? (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[#111827]"
        >
          {label}
          {required ? <span className="ml-1 text-[#DC2626]">*</span> : null}
        </label>
      ) : null}

      {children}

      {error ? (
        <p id={helperId} className="text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      ) : hint ? (
        <p id={helperId} className="text-xs text-[#64748B]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const INPUT_BASE =
  'w-full min-w-0 rounded-lg border bg-white text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]';

export function Input({
  label,
  hint,
  error,
  leftIcon,
  containerClassName,
  className,
  id,
  required,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <FieldWrapper
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      containerClassName={containerClassName}
    >
      <div className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute left-3 text-[#64748B]">
            {leftIcon}
          </span>
        ) : null}
        <input
          id={fieldId}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error || hint ? `${fieldId}-helper` : undefined}
          className={cn(
            INPUT_BASE,
            'h-10 px-3',
            Boolean(leftIcon) && 'pl-9',
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
              : 'border-[#E5E7EB] focus:border-[#059669] focus:ring-[#059669]/20',
            className
          )}
          {...rest}
        />
      </div>
    </FieldWrapper>
  );
}

export function Textarea({
  label,
  hint,
  error,
  containerClassName,
  className,
  id,
  required,
  rows = 3,
  ...rest
}: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <FieldWrapper
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      containerClassName={containerClassName}
    >
      <textarea
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? `${fieldId}-helper` : undefined}
        className={cn(
          INPUT_BASE,
          'p-3',
          error
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
            : 'border-[#E5E7EB] focus:border-[#059669] focus:ring-[#059669]/20',
          className
        )}
        {...rest}
      />
    </FieldWrapper>
  );
}

export function Select({
  label,
  hint,
  error,
  containerClassName,
  className,
  id,
  required,
  children,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <FieldWrapper
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      containerClassName={containerClassName}
    >
      <select
        id={fieldId}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error || hint ? `${fieldId}-helper` : undefined}
        className={cn(
          INPUT_BASE,
          'h-10 px-3',
          error
            ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
            : 'border-[#E5E7EB] focus:border-[#059669] focus:ring-[#059669]/20',
          className
        )}
        {...rest}
      >
        {children}
      </select>
    </FieldWrapper>
  );
}
