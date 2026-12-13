import { AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import BrandLogo from '../../components/BrandLogo.jsx';

export function AuthField({
  label,
  Icon,
  type = 'text',
  hint,
  error,
  showPasswordToggle = false,
  ...inputProps
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const [showPassword, setShowPassword] = useState(false);

  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;
  const resolvedType = showPasswordToggle ? (showPassword ? 'text' : 'password') : type;
  const borderClasses = error
    ? 'border-fail bg-fail/5 focus:border-fail'
    : 'border-line bg-white hover:border-petrol/45 focus:border-petrol';

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[12.5px] font-semibold text-petrol">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
        )}
        <input
          id={id}
          type={resolvedType}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          className={`min-h-[38px] w-full rounded-xl border ${borderClasses} ${
            Icon ? 'pl-9' : 'px-3'
          } ${showPasswordToggle ? 'pr-10' : 'pr-3'} text-[13.5px] text-ink transition-colors`}
          {...inputProps}
        />
        {showPasswordToggle && (
          <button
            type="button"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-petrol"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-[12px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-1 text-[12px] font-semibold text-fail">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

// A single card for the password pages.
export default function AuthShell({ backTo = '/cars', backLabel = 'Back to cars', children }) {
  return (
    <div className="px-4 py-12 max-sm:py-6">
      <div className="auth-card mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-line bg-white text-ink">
        <div className="flex justify-center bg-petrol py-6">
          <BrandLogo tone="light" className="h-16 w-auto" />
        </div>
        <div className="p-6 sm:p-8">
          <Link
            to={backTo}
            className="mb-3 inline-flex min-h-target items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-plate"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {backLabel}
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}
