export const PAGE_SIZES = [10, 20, 50];
const DEFAULT_SIZE = 20;

export function readPageSize(text) {
  const size = Number(text);
  return PAGE_SIZES.includes(size) ? size : DEFAULT_SIZE;
}

export function matches(text, search) {
  const lower = text.toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => lower.includes(word));
}

function compare(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'en', { numeric: true });
}

// readers: { columnKey: (row) => value }. A row without a value stays at the bottom both ways.
export function sortRows(rows, sort, readers) {
  const read = readers[sort.key];
  if (!read) return rows;
  return [...rows].sort((a, b) => {
    const first = read(a) ?? null;
    const second = read(b) ?? null;
    if (first === null || second === null) return Number(first === null) - Number(second === null);
    return compare(first, second) * (sort.isDown ? -1 : 1);
  });
}

export function takePage(rows, page, limit) {
  const totalPages = Math.max(1, Math.ceil(rows.length / limit));
  const current = Math.min(page, totalPages);
  return {
    rows: rows.slice((current - 1) * limit, current * limit),
    meta: { page: current, limit, total: rows.length, totalPages },
  };
}
