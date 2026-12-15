import { ArrowLeftIcon } from '@phosphor-icons/react';
import { Link } from 'react-router';

// back: { to, label } for a page under a list. children: facts under the title.
export default function PageHeader({ title, text, back, actions, children }) {
  return (
    <div className="mb-6">
      {back && (
        <Link
          to={back.to}
          className="mb-1 inline-flex min-h-8 items-center pointer-coarse:min-h-11 gap-1.5 text-(length:--ws-note) text-muted hover:text-petrol hover:underline print:hidden"
        >
          <ArrowLeftIcon weight="bold" aria-hidden="true" className="size-3.5" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1>{title}</h1>
          {text && <p className="mt-1.5 max-w-3xl text-(length:--ws-text) text-muted">{text}</p>}
          {children}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Facts({ children }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-(length:--ws-text) text-muted">
      {children}
    </div>
  );
}
