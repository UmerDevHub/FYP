import { Button } from '../../components/ui.jsx';

// FR-CU-03: the list in pages. One page needs no buttons.
export default function Pager({ meta, onPage }) {
  const pageCount = Math.ceil(meta.total / meta.limit);
  if (pageCount <= 1) return null;

  return (
    <nav aria-label="Pages" className="mt-8 flex flex-wrap items-center gap-4">
      <Button variant="secondary" disabled={meta.page === 1} onClick={() => onPage(meta.page - 1)}>
        Previous page
      </Button>
      <p>
        Page {meta.page} of {pageCount}
      </p>
      <Button
        variant="secondary"
        disabled={meta.page === pageCount}
        onClick={() => onPage(meta.page + 1)}
      >
        Next page
      </Button>
    </nav>
  );
}
