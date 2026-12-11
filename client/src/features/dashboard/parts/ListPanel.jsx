import { CircleCheck } from 'lucide-react';
import { Link } from 'react-router';
import Panel from './Panel.jsx';

// The soft colour of an item's icon and tag. The tag always says the same thing in words.
export const TONES = {
  orange: 'bg-[#f76b15]/10 text-[var(--tone-orange)]',
  amber: 'bg-[#f59e0b]/12 text-[var(--tone-amber)]',
  green: 'bg-[#30a46c]/10 text-[var(--tone-green)]',
  red: 'bg-[#e5484d]/10 text-[var(--tone-red)]',
  grey: 'bg-petrol-tint text-muted',
};

// A short list of things to look at, each in its own small box.
// queries: the loading states behind the list. items: { key, Icon, tone, title, detail, tag, to }.
export default function ListPanel({ Icon, title, to, queries, items, empty, className }) {
  const isPending = queries.some((query) => query.isPending);
  const failed = queries.find((query) => query.isError);

  return (
    <Panel
      Icon={Icon}
      title={title}
      className={className}
      actions={
        to && (
          <Link to={to} className="ws-button">
            See all
          </Link>
        )
      }
    >
      {isPending && <p className="py-4 text-[13px] text-muted">Loading…</p>}
      {failed && (
        <p role="alert" className="py-4 text-[13px] text-fail">
          {failed.error.message}
        </p>
      )}
      {!isPending && !failed && items.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-[#30a46c]/10 text-[var(--tone-green)]">
            <CircleCheck aria-hidden="true" className="size-5" />
          </span>
          <p className="text-[13px] text-muted">{empty}</p>
        </div>
      )}
      {!isPending && !failed && items.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.key}>
              <Link
                to={item.to}
                className="flex min-h-14 items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition-colors hover:bg-paper"
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full ${TONES[item.tone]}`}
                >
                  <item.Icon aria-hidden="true" className="size-[17px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[13px] font-medium text-petrol sm:truncate">
                    {item.title}
                  </span>
                  <span className="block truncate text-[12px] text-muted">{item.detail}</span>
                </span>
                {item.tag && (
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[12px] font-medium ${TONES[item.tone]}`}
                  >
                    {item.tag}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
