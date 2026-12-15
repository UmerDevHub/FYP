import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import LoadingText from '../LoadingText.jsx';

export function Band({ isGrey = false, id, className = '', children }) {
  let background = 'bg-white';
  if (isGrey) {
    background = 'bg-paper';
  }

  return (
    <section id={id} className={`scroll-mt-4 py-10 max-sm:py-8 ${background} ${className}`}>
      <div className="site-container">{children}</div>
    </section>
  );
}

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
        {trail.map((step, place) => {
          if (step.to) {
            return (
              <li key={step.label}>
                <Link to={step.to} className="hover:text-plate">
                  {step.label}
                </Link>{' '}
                /
              </li>
            );
          }

          let current;
          if (place === trail.length - 1) {
            current = 'page';
          }
          return (
            <li key={step.label}>
              <span aria-current={current}>{step.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// tabs: [{ id, label, content }]
export function LineTabs({ tabs, label }) {
  const [chosenId, setChosenId] = useState(tabs[0].id);
  const baseId = useId();

  let chosen = tabs.find((tab) => tab.id === chosenId);
  if (!chosen) {
    chosen = tabs[0];
  }

  // The arrow keys move between the tabs, as screen reader users expect.
  function handleKey(event) {
    let step = 0;
    if (event.key === 'ArrowRight') {
      step = 1;
    }
    if (event.key === 'ArrowLeft') {
      step = -1;
    }
    if (step === 0) return;

    const nextPlace = (tabs.indexOf(chosen) + step + tabs.length) % tabs.length;
    const next = tabs[nextPlace];
    setChosenId(next.id);

    const nextButton = document.getElementById(`${baseId}-${next.id}`);
    if (nextButton) {
      nextButton.focus();
    }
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

          let tabIndex = -1;
          let look = 'border-transparent hover:text-plate';
          if (isChosen) {
            tabIndex = 0;
            look = 'border-plate font-heading font-bold';
          }

          return (
            <button
              key={tab.id}
              id={`${baseId}-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isChosen}
              aria-controls={`${baseId}-panel`}
              tabIndex={tabIndex}
              onClick={() => setChosenId(tab.id)}
              className={`shrink-0 cursor-pointer border-b-[3px] py-3 text-[18px] leading-tight max-sm:text-[16px] ${look}`}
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

// Cards in a row that slides sideways. itemClassName sets the card width, for example "w-1/4".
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

export function EmptyBox({ message, children }) {
  return (
    <div className="site-box flex flex-col items-center gap-4 px-6 py-11 text-center">
      <p className="font-heading text-[16px] font-bold text-petrol">{message}</p>
      {children}
    </div>
  );
}

export function Notice({ tone = 'fail', children }) {
  const looks = {
    fail: 'border-fail/30 bg-fail/5 text-fail',
    pass: 'border-pass/30 bg-pass/5 text-pass',
    warn: 'border-[#f0d3bd] bg-[#fffaf5] text-[#8f3900]',
  };

  let role = 'status';
  if (tone === 'fail') {
    role = 'alert';
  }

  return (
    <p role={role} className={`rounded-[3px] border px-4 py-3 text-[14px] ${looks[tone]}`}>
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

// missing: what to say when the thing does not exist
export function PageError({ query, missing, to = '/cars', linkLabel = 'See All Cars' }) {
  const isMissing = missing && [400, 403, 404].includes(query.error.status);

  let message = query.error.message;
  let action = (
    <button type="button" onClick={() => query.refetch()} className="site-btn site-btn-accent">
      Try Again
    </button>
  );
  if (isMissing) {
    message = missing;
    action = (
      <Link to={to} className="site-btn site-btn-accent">
        {linkLabel}
      </Link>
    );
  }

  return (
    <div className="site-container py-12">
      <EmptyBox message={message}>{action}</EmptyBox>
    </div>
  );
}
