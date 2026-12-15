import { useCallback } from 'react';
import DataTable, { TableEmpty, TableError, TableSkeleton } from './DataTable.jsx';
import SearchField from './SearchField.jsx';
import TableFooter from './TableFooter.jsx';
import Toolbar from './Toolbar.jsx';
import ViewTabs from './ViewTabs.jsx';
import { matches, readPageSize, sortRows, takePage } from './listTools.js';
import { useListParams } from './useListParams.js';

export const ALL_VIEW = { id: 'all', label: 'All' };

// One tab for each step. views: [{ id, label, statuses }]; a view without statuses holds every row.
// The tab is in the address as status. search: { label, placeholder, read(row) }.
// sortBy: { columnKey: (row) => value }.
export default function StatusList({
  query,
  views,
  defaultView,
  search,
  columns,
  sortBy,
  defaultSort,
  noun,
  caption,
  emptyMessages = {},
}) {
  const list = useListParams(defaultSort);
  const { change } = list;
  const runSearch = useCallback((q) => change({ q }), [change]);

  const rows = query.data ?? [];
  const inView = (view) => (row) => !view.statuses || view.statuses.includes(row.status);
  const view =
    views.find((item) => item.id === list.get('status')) ??
    views.find((item) => item.id === defaultView);
  const text = list.get('q');
  const found = rows.filter(inView(view)).filter((row) => !text || matches(search.read(row), text));
  const page = takePage(
    sortRows(found, list.sort, sortBy),
    list.page,
    readPageSize(list.get('limit')),
  );

  return (
    <div className="ws-card">
      <ViewTabs
        label="Status"
        current={view.id}
        onChoose={(id) => change({ status: id })}
        views={views.map((item) => ({
          ...item,
          count: query.data && rows.filter(inView(item)).length,
        }))}
      />
      <Toolbar onClear={text ? () => change({ q: '' }) : undefined}>
        <SearchField
          label={search.label}
          placeholder={search.placeholder}
          value={text}
          onSearch={runSearch}
        />
      </Toolbar>
      {query.isPending && <TableSkeleton label={`Loading the ${noun[1]}.`} />}
      {query.isError && <TableError message={query.error.message} onRetry={query.refetch} />}
      {query.isSuccess && found.length === 0 && (
        <TableEmpty
          message={
            text
              ? `No ${noun[1]} match “${text}” here.`
              : (emptyMessages[view.id] ?? `No ${noun[1]} here.`)
          }
        />
      )}
      {found.length > 0 && (
        <>
          <DataTable
            caption={caption}
            columns={columns}
            rows={page.rows}
            sort={list.sort}
            onSort={list.sortBy}
          />
          <TableFooter
            meta={page.meta}
            noun={noun[page.meta.total === 1 ? 0 : 1]}
            onPage={list.setPage}
            onSize={list.setSize}
          />
        </>
      )}
    </div>
  );
}
