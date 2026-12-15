import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { PAGE_SIZES } from './listTools.js';

// meta: { page, limit, total, totalPages }, as the server sends it
export default function TableFooter({ meta, noun, onPage, onSize }) {
  const first = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const last = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="flex mx-5 min-h-13 flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-2 text-(length:--ws-note) text-muted">
      <p role="status" className="tabular-nums">
        {first}–{last} of {meta.total} {noun}
      </p>
      <div className="flex items-center gap-5">
        {onSize && meta.total > PAGE_SIZES[0] && (
          <label className="flex items-center gap-2">
            Rows per page
            <select
              value={meta.limit}
              onChange={(event) => onSize(Number(event.target.value))}
              className="min-h-8 cursor-pointer rounded-[8px] bg-(--ws-fill) pl-2.5 text-(length:--ws-note) text-ink"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
        {meta.totalPages > 1 && (
          <nav aria-label="Pages" className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous page"
              disabled={meta.page <= 1}
              onClick={() => onPage(meta.page - 1)}
              className="ws-icon-button"
            >
              <CaretLeftIcon aria-hidden="true" weight="bold" className="size-4" />
            </button>
            <span className="text-ink tabular-nums">
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={meta.page >= meta.totalPages}
              onClick={() => onPage(meta.page + 1)}
              className="ws-icon-button"
            >
              <CaretRightIcon aria-hidden="true" weight="bold" className="size-4" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
