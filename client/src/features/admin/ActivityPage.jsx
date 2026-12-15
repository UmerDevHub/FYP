import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router';
import DataTable, {
  TableEmpty,
  TableError,
  TableSkeleton,
} from '../../components/staff/DataTable.jsx';
import { entryLook } from '../../components/staff/eventLooks.js';
import IconTile from '../../components/staff/IconTile.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import SearchField from '../../components/staff/SearchField.jsx';
import TableFooter from '../../components/staff/TableFooter.jsx';
import Toolbar, { FilterSelect } from '../../components/staff/Toolbar.jsx';
import { useListParams } from '../../components/staff/useListParams.js';
import { formatDateTime } from '../../lib/format.js';
import { sentence } from '../../lib/shortFormat.js';
import { useActivity, useActivityWords } from './adminHooks.js';
import { useRecordNames } from './recordNames.js';
import { toWords } from './toWords.js';

const DEFAULT_LIMIT = '20';
const FILTERS = ['user', 'action', 'entityType', 'from', 'to'];
const SHOWN_CHANGES = 2;

// "under_inspection" and true become "under inspection" and "yes"; the rest stays as it is.
function toText(value) {
  if (value === null || value === undefined || value === '') return 'none';
  if (value === true) return 'yes';
  if (value === false) return 'no';
  if (typeof value === 'object') return JSON.stringify(value);
  if (/^[a-z]+(_[a-z]+)+$/.test(value)) return toWords(value);
  return String(value);
}

// What an entry changed, one line per value: "Status: received → under inspection".
function listChanges({ oldValue, newValue }) {
  let before = {};
  if (oldValue) {
    before = oldValue;
  }
  let after = {};
  if (newValue) {
    after = newValue;
  }

  // Every name that is in the old or in the new values, once
  const names = Object.keys(before);
  for (const name of Object.keys(after)) {
    if (!names.includes(name)) {
      names.push(name);
    }
  }

  const lines = [];
  for (const name of names) {
    if (toText(before[name]) === toText(after[name])) continue;

    // "isActive" reads as "Active: yes → no".
    const label = sentence(toWords(name.replace(/^is(?=[A-Z])/, '')));
    if (!oldValue) {
      lines.push(`${label}: ${toText(after[name])}`);
    } else {
      lines.push(`${label}: ${toText(before[name])} → ${toText(after[name])}`);
    }
  }
  return lines;
}

function Changes({ entry }) {
  const changes = listChanges(entry);
  if (changes.length === 0) return <span className="text-muted">No values changed</span>;
  const line = (change) => (
    <span key={change} className="block break-words">
      {change}
    </span>
  );
  const rest = changes.slice(SHOWN_CHANGES);
  return (
    <div className="text-(length:--ws-note)">
      {changes.slice(0, SHOWN_CHANGES).map(line)}
      {rest.length > 0 && (
        <details>
          <summary className="cursor-pointer py-0.5 text-muted hover:text-petrol">
            {rest.length} more
          </summary>
          {rest.map(line)}
        </details>
      )}
    </div>
  );
}

function makeColumns(nameRecord) {
  return [
    {
      key: 'action',
      label: 'Action',
      isMain: true,
      render: (entry) => (
        <span className="flex items-center gap-2.5 font-medium text-petrol">
          <IconTile {...entryLook(entry)} className="size-7" />
          {sentence(toWords(entry.action))}
        </span>
      ),
    },
    {
      key: 'record',
      label: 'Record',
      render: (entry) => {
        const { name, to } = nameRecord(entry);
        if (!to) return name;
        return (
          <Link to={to} className="ws-link">
            {name}
          </Link>
        );
      },
    },
    { key: 'change', label: 'Change', render: (entry) => <Changes entry={entry} /> },
    {
      key: 'user',
      label: 'User',
      render: (entry) => {
        if (entry.userName) return entry.userName;
        return <span className="text-muted">The system</span>;
      },
    },
    {
      key: 'when',
      label: 'When',
      render: (entry) => (
        <span className="lg:whitespace-nowrap">{formatDateTime(entry.createdAt)}</span>
      ),
    },
  ];
}

function DateFilter({ label, value, onChange }) {
  let look = 'bg-(--ws-fill)';
  if (value) {
    look = 'bg-(--ws-fill-strong) font-medium';
  }

  return (
    <label className="flex min-w-[calc(50%-4px)] flex-1 items-center gap-2 text-(length:--ws-note) text-muted sm:min-w-0 sm:flex-none">
      {label}
      <input
        type="date"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`min-h-target min-w-0 flex-1 rounded-control px-3 text-(length:--ws-text) text-ink ${look}`}
      />
    </label>
  );
}

export default function ActivityPage() {
  const [searchParams] = useSearchParams();
  const { get, change, setPage, setSize } = useListParams({ key: '', isDown: false });
  const search = useCallback((user) => change({ user }), [change]);
  const wordsQuery = useActivityWords();
  let words = { actions: [], entityTypes: [] };
  if (wordsQuery.data) {
    words = wordsQuery.data;
  }
  const nameRecord = useRecordNames();

  const filters = new URLSearchParams(searchParams);
  if (!filters.has('limit')) filters.set('limit', DEFAULT_LIMIT);
  const activity = useActivity(filters.toString());

  let isFiltered = false;
  for (const name of FILTERS) {
    if (get(name)) {
      isFiltered = true;
    }
  }

  function clear() {
    const emptyFilters = {};
    for (const name of FILTERS) {
      emptyFilters[name] = '';
    }
    change(emptyFilters);
  }

  // The choices of a filter: the first one means all
  function toOptions(list, allLabel) {
    const options = [{ value: '', label: allLabel }];
    for (const word of list) {
      options.push({ value: word, label: sentence(toWords(word)) });
    }
    return options;
  }

  let rows = [];
  let entryWord = 'entries';
  if (activity.data) {
    rows = activity.data.data;
    if (activity.data.meta.total === 1) {
      entryWord = 'entry';
    }
  }

  let onClear;
  if (isFiltered) {
    onClear = clear;
  }

  return (
    <div>
      <title>Activity log | AK Motors</title>
      <PageHeader
        title="Activity log"
        text="Every change in the system, newest first. Entries cannot be edited or deleted."
      />
      <div className="ws-card">
        <Toolbar onClear={onClear}>
          <SearchField
            label="Search by user"
            placeholder="User name"
            value={get('user')}
            onSearch={search}
          />
          <FilterSelect
            label="Action"
            value={get('action')}
            onChange={(action) => change({ action })}
            options={toOptions(words.actions, 'All actions')}
          />
          <FilterSelect
            label="Record"
            value={get('entityType')}
            onChange={(entityType) => change({ entityType })}
            options={toOptions(words.entityTypes, 'All records')}
          />
          <DateFilter label="From" value={get('from')} onChange={(from) => change({ from })} />
          <DateFilter label="To" value={get('to')} onChange={(to) => change({ to })} />
        </Toolbar>
        {activity.isPending && <TableSkeleton label="Loading the log." />}
        {activity.isError && (
          <TableError message={activity.error.message} onRetry={activity.refetch} />
        )}
        {activity.isSuccess && rows.length === 0 && (
          <TableEmpty message="No entries match these filters." />
        )}
        {rows.length > 0 && (
          <>
            <DataTable caption="Activity log" columns={makeColumns(nameRecord)} rows={rows} />
            <TableFooter
              meta={activity.data.meta}
              noun={entryWord}
              onPage={setPage}
              onSize={setSize}
            />
          </>
        )}
      </div>
    </div>
  );
}
