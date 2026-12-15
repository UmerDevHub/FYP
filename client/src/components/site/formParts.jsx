import { useId } from 'react';

export function FormBox({ title, note, children }) {
  return (
    <section className="border border-t-4 border-line border-t-[#e6e7e7] bg-white px-[29px] pt-8 pb-11 max-sm:px-4 max-sm:pt-5 max-sm:pb-7">
      <h2 className="font-body text-[24px] leading-tight font-normal text-ink max-sm:text-[20px]">
        {title}
      </h2>
      {note && <p className="mt-2">{note}</p>}
      <div className="mt-6 space-y-[17px] max-sm:mt-5">{children}</div>
    </section>
  );
}

function TipBulb({ className }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M16 7a7.5 7.5 0 0 0-4.6 13.4c.9.8 1.4 1.7 1.5 2.8h6.2c.1-1.1.6-2 1.5-2.8A7.5 7.5 0 0 0 16 7Zm-3 17.4h6v1.8h-6zm.8 3h4.4L17 29.4h-2z"
      />
      <path
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M16 1.5v2.5M6.5 5.5l1.7 1.7M25.5 5.5l-1.7 1.7M1.800 14.5h2.7M30.200 14.5h-2.7M6.5 23.5l1.7-1.7M25.5 23.5l-1.7-1.7"
      />
    </svg>
  );
}

// children(props) gets the id and error for the field
export function FormRow({
  label,
  isRequired = false,
  tip,
  TipIcon = TipBulb,
  hint,
  error,
  isWide = false,
  children,
}) {
  const id = useId();
  const noteId = `${id}-note`;

  let describedBy;
  if (error || hint) {
    describedBy = noteId;
  }
  const fieldProps = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy,
    'aria-required': isRequired,
  };

  let fieldClasses = 'min-w-0';
  if (isWide) {
    fieldClasses += ' md:col-span-2';
  }

  return (
    <div className="grid gap-x-5 gap-y-1.5 md:grid-cols-[220px_354px_1fr]">
      <label htmlFor={id} className="text-[16px] md:pt-3 md:text-right">
        {label}
        {isRequired && (
          <span aria-hidden="true" className="text-fail">
            {' '}
            *
          </span>
        )}
      </label>
      <div className={fieldClasses}>
        {children(fieldProps)}
        {error && (
          <p id={noteId} className="mt-1 text-[12.5px] text-fail">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={noteId} className="mt-1 text-[12px] text-muted">
            {hint}
          </p>
        )}
      </div>
      {tip && !isWide && (
        <p className="flex items-start gap-4 text-[14px] max-md:mt-1 max-md:gap-2 max-md:text-[13px] max-md:text-muted md:pt-1 md:pl-6">
          <TipIcon
            aria-hidden="true"
            className="size-8 shrink-0 stroke-[1.75] text-plate max-md:size-5"
          />
          {tip}
        </p>
      )}
    </div>
  );
}

export function PrefixInput({ prefix, ...inputProps }) {
  return (
    <div className="flex">
      <span
        aria-hidden="true"
        className="flex min-w-[45px] items-center justify-center rounded-l-[3px] border border-r-0 border-line bg-[#ebebeb] px-2 text-[16px]"
      >
        {prefix}
      </span>
      <input className="site-input min-w-0 rounded-l-none" {...inputProps} />
    </div>
  );
}
