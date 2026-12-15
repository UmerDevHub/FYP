import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

// Filters, sorting and page live in the address. defaultSort: { key, isDown }
export function useListParams(defaultSort) {
  const [params, setParams] = useSearchParams();

  const change = useCallback(
    (changes, { keepPage = false } = {}) => {
      setParams(
        (before) => {
          const next = new URLSearchParams(before);
          if (!keepPage) next.delete('page');
          for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value);
            else next.delete(name);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const sort = params.get('sort')
    ? { key: params.get('sort'), isDown: params.get('dir') === 'desc' }
    : defaultSort;

  function sortBy(key) {
    const isDown = sort.key === key && !sort.isDown;
    change({ sort: key, dir: isDown ? 'desc' : 'asc' });
  }

  return {
    get: (name) => params.get(name) ?? '',
    change,
    sort,
    sortBy,
    page: Math.max(1, Math.floor(Number(params.get('page'))) || 1),
    setPage: (page) => change({ page: page > 1 ? String(page) : '' }, { keepPage: true }),
    setSize: (size) => change({ limit: String(size) }),
  };
}
