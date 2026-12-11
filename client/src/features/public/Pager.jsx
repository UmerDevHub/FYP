import { ChevronLeft, ChevronRight } from 'lucide-react';

function buildPageItems(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push('ellipsis-left');
  for (let page = start; page <= end; page++) {
    items.push(page);
  }
  if (end < total - 1) items.push('ellipsis-right');
  items.push(total);
  return items;
}

// FR-CU-03: numbered pagination with previous/next arrows. One page needs no controls.
export default function Pager({ meta, onPage }) {
  if (meta.totalPages <= 1) return null;

  const items = buildPageItems(meta.page, meta.totalPages);

  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        aria-label="Previous page"
        disabled={meta.page === 1}
        onClick={() => onPage(meta.page - 1)}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-petrol transition-colors hover:bg-petrol-tint disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>

      {items.map((item) => {
        if (typeof item !== 'number') {
          return (
            <span
              key={item}
              aria-hidden="true"
              className="px-2 text-[13px] font-semibold text-muted"
            >
              ...
            </span>
          );
        }
        const isCurrent = item === meta.page;
        return (
          <button
            key={item}
            type="button"
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => onPage(item)}
            className={`inline-flex min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 py-1.5 font-heading text-[14px] font-bold transition-colors ${
              isCurrent
                ? 'bg-plate text-ink shadow-2xs'
                : 'border border-transparent bg-transparent text-ink hover:border-line hover:bg-white'
            }`}
          >
            {item}
          </button>
        );
      })}

      <button
        type="button"
        aria-label="Next page"
        disabled={meta.page === meta.totalPages}
        onClick={() => onPage(meta.page + 1)}
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-white text-petrol transition-colors hover:bg-petrol-tint disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}
