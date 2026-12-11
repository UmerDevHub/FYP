// The UI kit: every screen is built from these parts. Styles use the tokens in index.css only.
import { AlertCircle, LoaderCircle } from 'lucide-react';
import { useId } from 'react';

// ---------- Button ----------

const BUTTON_VARIANTS = {
  primary: 'bg-petrol text-paper hover:brightness-115 shadow-2xs',
  accent: 'bg-plate text-ink hover:brightness-95 shadow-2xs',
  secondary: 'border border-line bg-white text-ink hover:bg-paper shadow-2xs',
  danger: 'bg-fail text-white hover:brightness-110 shadow-2xs',
};

// type="button" by default, so a button inside a form never sends the form by accident.
export function Button({
  variant = 'primary',
  type = 'button',
  isBusy = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
      className={`inline-flex min-h-target cursor-pointer items-center justify-center gap-2 rounded-xl px-4 font-heading text-[14px] font-bold transition-[background-color,color,filter,scale] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {isBusy && <Spinner />}
      {children}
    </button>
  );
}

export function Spinner() {
  return <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />;
}

// ---------- Field, Select, Textarea ----------

function controlClasses(error, hasIcon = false) {
  const border = error
    ? 'border-fail bg-fail/5 focus:border-fail'
    : 'border-line bg-white hover:border-petrol/45 focus:border-petrol';
  const padding = hasIcon ? 'pl-9 pr-3' : 'px-3';
  return `min-h-target w-full rounded-xl border ${border} ${padding} text-[14px] text-ink transition-colors disabled:cursor-not-allowed disabled:bg-paper disabled:text-muted disabled:opacity-80`;
}

// Gives a control its id and links its hint and error to it, so screen readers read them too.
function useFieldIds(hint, error) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  // The ids of the texts that describe the control, for example "id-hint id-error".
  const describingIds = [];
  if (hint) describingIds.push(hintId);
  if (error) describingIds.push(errorId);
  const describedBy = describingIds.length > 0 ? describingIds.join(' ') : undefined;
  return { id, hintId, errorId, describedBy };
}

function FieldText({ ids, hint, error }) {
  return (
    <>
      {hint && !error && (
        <p id={ids.hintId} className="text-[12px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={ids.errorId} className="flex items-start gap-1 text-[12px] font-semibold text-fail">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </>
  );
}

// hideLabel: for a filter in a toolbar, where the box itself says what it is. Screen readers still
// read the label.
export function Field({
  label,
  hideLabel = false,
  wrapperClassName = '',
  badge,
  hint,
  error,
  icon: Icon,
  ...inputProps
}) {
  const ids = useFieldIds(hint, error);
  return (
    <div className={`flex flex-col gap-1 ${wrapperClassName}`}>
      {hideLabel ? (
        <label htmlFor={ids.id} className="sr-only">
          {label}
        </label>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={ids.id} className="text-[13px] font-semibold text-petrol">
            {label}
          </label>
          {badge && (
            <span className="rounded-md bg-petrol-tint px-2 py-0.5 text-[12px] font-semibold text-petrol">
              {badge}
            </span>
          )}
        </div>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
        )}
        <input
          id={ids.id}
          aria-describedby={ids.describedBy}
          aria-invalid={Boolean(error)}
          className={controlClasses(error, Boolean(Icon))}
          {...inputProps}
        />
      </div>
      <FieldText ids={ids} hint={hint} error={error} />
    </div>
  );
}

// options: [{ value, label }]
export function Select({
  label,
  hideLabel = false,
  wrapperClassName = '',
  hint,
  error,
  options,
  icon: Icon,
  ...selectProps
}) {
  const ids = useFieldIds(hint, error);
  return (
    <div className={`flex flex-col gap-1 ${wrapperClassName}`}>
      <label
        htmlFor={ids.id}
        className={hideLabel ? 'sr-only' : 'text-[13px] font-semibold text-petrol'}
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
        )}
        <select
          id={ids.id}
          aria-describedby={ids.describedBy}
          aria-invalid={Boolean(error)}
          className={controlClasses(error, Boolean(Icon))}
          {...selectProps}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <FieldText ids={ids} hint={hint} error={error} />
    </div>
  );
}

export function Textarea({ label, hint, error, ...textareaProps }) {
  const ids = useFieldIds(hint, error);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={ids.id} className="text-[13px] font-semibold text-petrol">
        {label}
      </label>
      <textarea
        id={ids.id}
        rows={4}
        aria-describedby={ids.describedBy}
        aria-invalid={Boolean(error)}
        className={`${controlClasses(error)} py-2`}
        {...textareaProps}
      />
      <FieldText ids={ids} hint={hint} error={error} />
    </div>
  );
}

// ---------- Badge and Card ----------

// A status is always a word; the colour only supports it.
const BADGE_TONES = {
  neutral: 'border-line bg-paper text-muted',
  info: 'border-info/25 bg-sky-50 text-info',
  pass: 'border-pass/25 bg-pass/10 text-pass',
  warn: 'border-amber/60 bg-amber-tint text-warn',
  fail: 'border-fail/25 bg-fail/10 text-fail',
};

export function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`ui-badge inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[12px] font-semibold whitespace-nowrap ${BADGE_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

// Only for objects, such as a car. Everything else uses plain rows and lines.
export function Card({ children }) {
  return <article className="rounded-control border border-line bg-paper">{children}</article>;
}
