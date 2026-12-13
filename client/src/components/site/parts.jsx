// The small parts every customer page is built from. Their styles are in app/site.css.
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import LoadingText from '../LoadingText.jsx';

// A section of the home page. White and grey sections follow each other.
export function Band({ isGrey = false, id, className = '', children }) {
  return (
    <section
      id={id}
      className={`scroll-mt-4 py-10 max-sm:py-8 ${isGrey ? 'bg-paper' : 'bg-white'} ${className}`}
    >
      <div className="site-container">{children}</div>
    </section>
  );
}

// The heading of a section, with a "View all" link on the right.
export function SectionHead({ title, to, linkLabel }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
      <h2 className="site-heading">{title}</h2>
      {to && (
        <Link to={to} className="site-link text-[14px]">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function TickList({ items, className = '' }) {
  return (
    <ul className={`space-y-1.5 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-plate" strokeWidth={3} />
          {item}
        </li>
      ))}
    </ul>
  );
}

// trail: [{ label, to }]. The last one is the page itself and has no link.
export function Breadcrumb({ trail }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap gap-x-1.5 text-[14px] text-muted">
        {trail.map(({ label, to }, place) => (
          <li key={label}>
            {to ? (
              <>
                <Link to={to} className="hover:text-plate">
                  {label}
                </Link>{' '}
                /
              </>
            ) : (
              <span aria-current={place === trail.length - 1 ? 'page' : undefined}>{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

// A row of tabs with a line under the chosen one. tabs: [{ id, label, content }]
export function LineTabs({ tabs, label }) {
  const [chosenId, setChosenId] = useState(tabs[0].id);
  const baseId = useId();
  const chosen = tabs.find((tab) => tab.id === chosenId) ?? tabs[0];

  // The arrow keys move between the tabs, as screen reader users expect.
  function handleKey(event) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = tabs[(tabs.indexOf(chosen) + step + tabs.length) % tabs.length];
    setChosenId(next.id);
    document.getElementById(`${baseId}-${next.id}`)?.focus();
  }

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={handleKey}
        className="site-scroller gap-12 border-b border-line max-sm:gap-7"
      >
        {tabs.map((tab) => {
          const isChosen = tab === chosen;
          return (
            <button
              key={tab.id}
              id={`${baseId}-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isChosen}
              aria-controls={`${baseId}-panel`}
              tabIndex={isChosen ? 0 : -1}
              onClick={() => setChosenId(tab.id)}
              className={`shrink-0 cursor-pointer border-b-[3px] py-3 text-[18px] leading-tight max-sm:text-[16px] ${
                isChosen
                  ? 'border-plate font-heading font-bold'
                  : 'border-transparent hover:text-plate'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-${chosen.id}`}
        className="pt-7"
      >
        {chosen.content}
      </div>
    </>
  );
}

const ARROW =
  'absolute top-1/2 z-10 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#8a8a8a] shadow-[0_1px_6px_rgb(0_0_0/0.25)] hover:text-plate disabled:hidden max-md:hidden';

// Cards in a row that slides sideways: with the round arrows, or with a finger.
// itemClassName sets the width, for example "w-1/4".
export function Carousel({ label, itemClassName, children }) {
  const track = useRef(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });
  const count = Children.count(children);

  function measure() {
    const { scrollLeft, clientWidth, scrollWidth } = track.current;
    setEdges({
      atStart: scrollLeft < 4,
      atEnd: scrollLeft + clientWidth > scrollWidth - 4,
    });
  }

  useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(track.current);
    measure();
    return () => observer.disconnect();
  }, [count]);

  function slide(direction) {
    track.current.scrollBy({ left: direction * track.current.clientWidth, behavior: 'smooth' });
  }

  return (
    <div role="group" aria-label={label} className="relative">
      <button
        type="button"
        aria-label={`${label}: previous`}
        disabled={edges.atStart}
        onClick={() => slide(-1)}
        className={`${ARROW} -left-5`}
      >
        <ChevronLeft aria-hidden="true" className="size-5" strokeWidth={3} />
      </button>
      <div ref={track} onScroll={measure} className="site-scroller -mx-2.5 py-1">
        {Children.map(children, (child) => (
          <div className={`shrink-0 snap-start px-2.5 ${itemClassName}`}>{child}</div>
        ))}
      </div>
      <button
        type="button"
        aria-label={`${label}: next`}
        disabled={edges.atEnd}
        onClick={() => slide(1)}
        className={`${ARROW} -right-5`}
      >
        <ChevronRight aria-hidden="true" className="size-5" strokeWidth={3} />
      </button>
    </div>
  );
}

// A white box with a grey line on top, for one part of a form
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

// A shining bulb, in front of a tip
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

// One row of a form: the label on the left, the field in the middle and a tip on the right. On a
// phone they stand under each other. The field gets its id and its error through children(props).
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
  const fieldProps = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': error || hint ? noteId : undefined,
    'aria-required': isRequired,
  };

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
      <div className={`min-w-0 ${isWide ? 'md:col-span-2' : ''}`}>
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

// A field with a grey box in front of it, such as KM or PKR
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

// Nothing to show: one sentence and the next step.
export function EmptyBox({ message, children }) {
  return (
    <div className="site-box flex flex-col items-center gap-4 px-6 py-11 text-center">
      <p className="font-heading text-[16px] font-bold text-petrol">{message}</p>
      {children}
    </div>
  );
}

// A message about something that went wrong or worked, inside a page or a form
export function Notice({ tone = 'fail', children }) {
  const looks = {
    fail: 'border-fail/30 bg-fail/5 text-fail',
    pass: 'border-pass/30 bg-pass/5 text-pass',
    warn: 'border-[#f0d3bd] bg-[#fffaf5] text-[#8f3900]',
  };
  return (
    <p
      role={tone === 'fail' ? 'alert' : 'status'}
      className={`rounded-[3px] border px-4 py-3 text-[14px] ${looks[tone]}`}
    >
      {children}
    </p>
  );
}

export function PageLoading() {
  return (
    <div className="site-container py-12">
      <LoadingText>Loading the page.</LoadingText>
    </div>
  );
}

// A whole page that could not be loaded. missing: what to say when the thing does not exist, so
// that asking again cannot help.
export function PageError({ query, missing, to = '/cars', linkLabel = 'See All Cars' }) {
  const isMissing = missing && [400, 403, 404].includes(query.error.status);
  return (
    <div className="site-container py-12">
      <EmptyBox message={isMissing ? missing : query.error.message}>
        {isMissing ? (
          <Link to={to} className="site-btn site-btn-accent">
            {linkLabel}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => query.refetch()}
            className="site-btn site-btn-accent"
          >
            Try Again
          </button>
        )}
      </EmptyBox>
    </div>
  );
}
