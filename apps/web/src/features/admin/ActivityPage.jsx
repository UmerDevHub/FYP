import { useSearchParams } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import Table from '../../components/Table.jsx';
import TextLink from '../../components/TextLink.jsx';
import { EmptyState } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { formatDateTime } from '../../lib/format.js';
import Pager from '../public/Pager.jsx';
import ActivityFilters from './ActivityFilters.jsx';
import { useActivity } from './adminHooks.js';
import { toWords } from './toWords.js';

// { status: 'accepted' } becomes "status: accepted".
function describeValues(values) {
  if (values === null) return 'None';
  const parts = [];
  for (const [name, value] of Object.entries(values)) {
    parts.push(`${toWords(name)}: ${value ?? 'none'}`);
  }
  return parts.join(', ');
}

function RecordName({ entry }) {
  const name = `${toWords(entry.entityType)} ${entry.entityId}`;
  if (entry.entityType === 'vehicle') {
    return <TextLink to={`/staff/vehicles/${entry.entityId}/history`}>{name}</TextLink>;
  }
  return name;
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
          <td>{formatDateTime(entry.createdAt)}</td>
          <td>{entry.userName ?? 'The system'}</td>
          <td className="font-semibold">{toWords(entry.action)}</td>
          <td>
            <RecordName entry={entry} />
          </td>
          <td className="text-small">{describeValues(entry.oldValue)}</td>
          <td className="text-small">{describeValues(entry.newValue)}</td>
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
      <h1 className="text-title">Activity log</h1>
      <ActivityFilters searchParams={searchParams} setSearchParams={setSearchParams} />
      {activity.isPending && <LoadingText>Loading the log.</LoadingText>}
      {activity.isError && (
        <LoadError message={activity.error.message} onRetry={activity.refetch} />
      )}
      {activity.isSuccess && activity.data.data.length === 0 && (
        <EmptyState
          message="No entries match these filters."
          action={
            <Button variant="secondary" onClick={() => setSearchParams({})}>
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
