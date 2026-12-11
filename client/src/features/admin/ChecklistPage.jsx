import { checklistItemSchema } from '@v360/shared/schemas';
import { ArrowDown, ArrowUp, ClipboardCheck, Folder, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import LoadError from '../../components/LoadError.jsx';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import ActiveBadge from './ActiveBadge.jsx';
import ActiveButton from './ActiveButton.jsx';
import { useChecklist, useMoveCheck } from './adminHooks.js';
import RowForm from './RowForm.jsx';

const FIELDS = [
  { name: 'category', label: 'Category', icon: Folder, placeholder: 'Enter category' },
  { name: 'name', label: 'Check', icon: ClipboardCheck, placeholder: 'Enter check name' },
];

const SKELETON_GROUPS = [1, 2];
const SKELETON_ROWS = [1, 2, 3];

// Walk once in backend order and start a new heading whenever category changes, so global
// positions (place) and Up/Down neighbour swaps stay exact.
function groupAdjacentByCategory(items) {
  const groups = [];
  items.forEach((item, place) => {
    const last = groups[groups.length - 1];
    if (last && last.category === item.category) {
      last.entries.push({ item, place });
    } else {
      groups.push({
        key: `${item.category}-${place}`,
        category: item.category,
        entries: [{ item, place }],
      });
    }
  });
  return groups;
}

function ChecklistSkeleton() {
  return (
    <div role="status" aria-label="Loading the checklist" className="mt-6 flex flex-col gap-5">
      <span className="sr-only">Loading the checklist.</span>
      {SKELETON_GROUPS.map((group) => (
        <div
          key={group}
          className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs"
        >
          <div className="border-b border-line bg-paper/45 px-5 py-3.5">
            <div className="h-4 w-36 animate-pulse rounded-lg bg-line/60" />
          </div>
          <div className="divide-y divide-line">
            {SKELETON_ROWS.map((row) => (
              <div key={row} className="flex items-center gap-4 px-5 py-3.5">
                <div className="h-4 w-6 animate-pulse rounded bg-paper" />
                <div className="h-4 flex-1 animate-pulse rounded-lg bg-paper" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CheckRow({ item, place, isFirst, isLast, onEdit }) {
  const moveCheck = useMoveCheck();

  function move(direction) {
    moveCheck.mutate({ id: item.id, direction });
  }

  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 md:flex-row md:items-center md:justify-between md:gap-4 md:px-5">
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="w-6 shrink-0 text-[13px] font-semibold text-muted tabular-nums">
            {place + 1}
          </span>
          <span className="min-w-0 font-semibold text-ink md:font-medium">{item.name}</span>
        </div>
        <div className="shrink-0">
          <ActiveBadge isActive={item.isActive} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 md:shrink-0">
        <Button
          variant="secondary"
          aria-label={`Move ${item.name} up`}
          disabled={isFirst || moveCheck.isPending}
          onClick={() => move('up')}
          className="min-h-[36px] min-w-[36px] px-2.5"
        >
          <ArrowUp aria-hidden="true" className="size-4" />
        </Button>
        <Button
          variant="secondary"
          aria-label={`Move ${item.name} down`}
          disabled={isLast || moveCheck.isPending}
          onClick={() => move('down')}
          className="min-h-[36px] min-w-[36px] px-2.5"
        >
          <ArrowDown aria-hidden="true" className="size-4" />
        </Button>
        <Button
          variant="secondary"
          onClick={() => onEdit(item)}
          className="min-h-[36px] flex-1 px-3 text-[13px] font-semibold md:flex-none"
        >
          <Pencil aria-hidden="true" className="size-3.5 shrink-0" />
          <span>Edit</span>
        </Button>
        <div className="flex-1 md:flex-none">
          <ActiveButton
            listName="checklist"
            path="/checklist-items"
            row={item}
            name={item.name}
            warning="New inspections do not ask for this check. Finished inspections keep their results."
            reactivateNote="This check will be reactivated."
          />
        </div>
      </div>
    </li>
  );
}

function ChecklistGroups({ items, onEdit }) {
  const groups = groupAdjacentByCategory(items);

  return (
    <div className="mt-6 flex flex-col gap-5">
      {groups.map((group) => (
        <section
          key={group.key}
          className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line bg-paper/45 px-5 py-3.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="font-heading text-[16px] font-bold text-petrol">{group.category}</h2>
              <span className="ui-badge rounded-md bg-petrol-tint px-2 py-0.5 text-[12px] font-medium text-muted tabular-nums">
                {group.entries.length} {group.entries.length === 1 ? 'check' : 'checks'}
              </span>
            </div>
          </div>
          <ol className="divide-y divide-line">
            {group.entries.map(({ item, place }) => (
              <CheckRow
                key={item.id}
                item={item}
                place={place}
                isFirst={place === 0}
                isLast={place === items.length - 1}
                onEdit={onEdit}
              />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

// FR-IN-11: the admin adds, edits, reorders and deactivates the checks of an inspection.
export default function ChecklistPage() {
  const checklist = useChecklist();
  // An empty object is a new check, null means the dialog is closed.
  const [editedItem, setEditedItem] = useState(null);
  const [message, setMessage] = useState(null);

  let title = 'Add a check';
  if (editedItem?.id) {
    title = `Edit ${editedItem.name}`;
  }

  function handleSaved() {
    setEditedItem(null);
    setMessage('Check saved.');
  }

  return (
    <div>
      <title>Inspection checklist | AK Motors</title>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-[28px] font-extrabold tracking-tight text-petrol sm:text-title">
            Inspection checklist
          </h1>
          <p className="mt-1 text-[14px] text-muted">
            The checks every inspector answers. The order here is the order on the inspection form.
          </p>
        </div>
        <Button variant="accent" onClick={() => setEditedItem({})}>
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          <span>Add check</span>
        </Button>
      </div>
      {checklist.isPending && <ChecklistSkeleton />}
      {checklist.isError && (
        <LoadError message={checklist.error.message} onRetry={checklist.refetch} />
      )}
      {checklist.isSuccess && <ChecklistGroups items={checklist.data} onEdit={setEditedItem} />}
      {editedItem && (
        <Dialog isOpen onClose={() => setEditedItem(null)} title={title}>
          <RowForm
            schema={checklistItemSchema}
            fields={FIELDS}
            startValues={{ category: editedItem.category ?? '', name: editedItem.name ?? '' }}
            listName="checklist"
            path="/checklist-items"
            rowId={editedItem.id}
            saveLabel="Save check"
            onSaved={handleSaved}
            onCancel={() => setEditedItem(null)}
          />
        </Dialog>
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
