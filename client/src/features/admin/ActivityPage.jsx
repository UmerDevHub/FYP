import { ArrowDown, Bell, Clock, Lock, Settings, User } from 'lucide-react';
import { useSearchParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import Table from '../../components/Table.jsx';
import TextLink from '../../components/TextLink.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { formatDateTime } from '../../lib/format.js';
import Pager from '../public/Pager.jsx';
import ActivityFilters from './ActivityFilters.jsx';
import { useActivity } from './adminHooks.js';
import { toWords } from './toWords.js';

const SKELETON_ROWS = [1, 2, 3, 4, 5];

function isChangedKey(name, values, otherValues) {
  return Boolean(
    values && otherValues && name in otherValues && values[name] !== otherValues[name],
  );
}

function ValuesBox({ label, tone, values, otherValues }) {
  const labelColor = tone === 'before' ? 'text-fail' : 'text-pass';

  if (values === null) {
    return (
      <div className="rounded-xl border border-line bg-paper px-3 py-2 text-[12.5px] text-muted">
        <span className={`mb-0.5 block text-[12px] font-bold md:hidden ${labelColor}`}>
          {label}
        </span>
        <span>None</span>
      </div>
    );
  }

  const boxStyle =
    tone === 'before' ? 'border-fail/20 bg-fail/5 text-ink' : 'border-pass/25 bg-pass/10 text-ink';
  const entries = Object.entries(values);

  return (
    <div className={`rounded-xl border px-3 py-2 text-[12.5px] leading-snug ${boxStyle}`}>
      <span className={`mb-1 block text-[12px] font-bold md:hidden ${labelColor}`}>{label}</span>
      <div className="flex flex-col gap-0.5">
        {entries.map(([name, value]) => (
          <div
            key={name}
            className={`break-words ${
              isChangedKey(name, values, otherValues) ? 'font-bold' : ''
            }`.trim()}
          >
            {toWords(name)}: {value ?? 'none'}
          </div>
        ))}
      </div>
    </div>
  );
}

function RecordName({ entry }) {
  const name = `${toWords(entry.entityType)} ${entry.entityId}`;
  if (entry.entityType === 'vehicle') {
    return <TextLink to={`/staff/vehicles/${entry.entityId}/history`}>{name}</TextLink>;
  }
  return <span>{name}</span>;
}

function ActivitySkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the log"
      className="mt-6 rounded-2xl border border-line bg-white p-4 shadow-2xs"
    >
      <span className="sr-only">Loading the log.</span>
      <div className="flex flex-col gap-3">
        {SKELETON_ROWS.map((item) => (
          <div key={item} className="flex items-center gap-4 py-2">
            <div className="size-8 shrink-0 animate-pulse rounded-full bg-paper" />
            <div className="h-4 flex-1 animate-pulse rounded-lg bg-paper" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityTable({ entries }) {
  return (
    <Table
      head={
        <>
          <th>When</th>
          <th>Who</th>
          <th>Action</th>
          <th>Record</th>
          <th>Before</th>
          <th>After</th>
        </>
      }
    >
      {entries.map((entry) => (
        <tr key={entry.id} className="align-top">
          <td className="text-[13px] text-muted md:whitespace-nowrap md:text-[13.5px]">
            <div className="flex items-center gap-2">
              <Clock aria-hidden="true" className="size-3.5 shrink-0 text-muted md:hidden" />
              <span>{formatDateTime(entry.createdAt)}</span>
            </div>
          </td>
          <td className="mt-0.5 text-[13.5px] md:mt-0">
            <div className="flex items-center gap-1.5">
              {entry.userName ? (
                <>
                  <User aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
                  <span className="font-medium text-ink">{entry.userName}</span>
                </>
              ) : (
                <>
                  <Settings aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
                  <span className="italic text-muted">The system</span>
                </>
              )}
            </div>
          </td>
          <td className="mt-2.5 font-semibold text-petrol md:mt-0 md:text-ink">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-info" />
              <span>{toWords(entry.action)}</span>
            </div>
          </td>
          <td className="mb-2 text-[13.5px] md:mb-0 md:text-[14px]">
            <RecordName entry={entry} />
          </td>
          <td className="mt-1 md:mt-0">
            <ValuesBox
              label="Before"
              tone="before"
              values={entry.oldValue}
              otherValues={entry.newValue}
            />
          </td>
          <td className="md:mt-0">
            <ArrowDown aria-hidden="true" className="mx-auto my-1 size-4 text-muted md:hidden" />
            <ValuesBox
              label="After"
              tone="after"
              values={entry.newValue}
              otherValues={entry.oldValue}
            />
          </td>
        </tr>
      ))}
    </Table>
  );
}

// FR-AD-06 and UC-36: the log can be searched but never changed.
export default function ActivityPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activity = useActivity(searchParams.toString());

  function goToPage(page) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', page);
    setSearchParams(nextParams);
  }

  return (
    <div>
      <title>Activity log | AK Motors</title>
      <div>
        <h1 className="flex items-center gap-2.5 font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
          <span>Activity log</span>
          <Lock aria-hidden="true" className="size-5 shrink-0 text-petrol/75" />
        </h1>
        <p className="mt-1 text-[14px] text-muted">
          A record of changes. Entries cannot be edited or deleted.
        </p>
      </div>
      <ActivityFilters searchParams={searchParams} setSearchParams={setSearchParams} />
      {activity.isPending && <ActivitySkeleton />}
      {activity.isError && (
        <LoadError message={activity.error.message} onRetry={activity.refetch} />
      )}
      {activity.isSuccess && activity.data.data.length === 0 && (
        <EmptyState
          icon={Bell}
          message="No entries match these filters."
          action={
            <Button variant="accent" onClick={() => setSearchParams({})}>
              Clear filters
            </Button>
          }
        />
      )}
      {activity.isSuccess && activity.data.data.length > 0 && (
        <>
          <ActivityTable entries={activity.data.data} />
          <Pager meta={activity.data.meta} onPage={goToPage} />
        </>
      )}
    </div>
  );
}
