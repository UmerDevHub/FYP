import { checklistItemSchema } from '@v360/shared/schemas';
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@phosphor-icons/react';
import { useCallback, useState } from 'react';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { TableEmpty, TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import { RowMenu } from '../../components/staff/Menu.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import SearchField from '../../components/staff/SearchField.jsx';
import Section from '../../components/staff/Section.jsx';
import Toolbar, { FilterSelect } from '../../components/staff/Toolbar.jsx';
import { matches } from '../../components/staff/listTools.js';
import { useListParams } from '../../components/staff/useListParams.js';
import { Button } from '../../components/ui.jsx';
import ActiveDialog, { ActiveBadge } from './ActiveDialog.jsx';
import { textOf } from '../../lib/format.js';
import { useChecklist, useMoveCheck } from './adminHooks.js';
import RowForm from './RowForm.jsx';

const FIELDS = [
  { name: 'category', label: 'Category', hint: 'Checks of the same category stand together.' },
  { name: 'name', label: 'Check' },
];

// Start a new group whenever the category changes. entries: [{ item, place }], in the order of the
// server; place is where the check stands in the whole list, also when a filter hides the others.
function groupByCategory(entries) {
  const groups = [];

  for (const entry of entries) {
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.category === entry.item.category) {
      lastGroup.entries.push(entry);
    } else {
      groups.push({ category: entry.item.category, entries: [entry] });
    }
  }
  return groups;
}

function CheckRow({ item, place, isFirst, isLast, onEdit, onSetActive }) {
  const moveCheck = useMoveCheck();

  function move(direction) {
    moveCheck.mutate({ id: item.id, direction });
  }

  let nameColor = 'text-muted';
  let switchLabel = 'Reactivate';
  if (item.isActive) {
    nameColor = 'text-petrol';
    switchLabel = 'Deactivate';
  }

  return (
    <li className="flex min-h-11 items-center gap-3 px-5 py-1 hover:bg-paper">
      <span className="w-6 shrink-0 text-right text-(length:--ws-note) text-muted tabular-nums">
        {place + 1}
      </span>
      <span className={`min-w-0 flex-1 ${nameColor}`}>
        {item.name}
        {moveCheck.isError && (
          <span role="alert" className="block text-(length:--ws-note) text-fail">
            {moveCheck.error.message}
          </span>
        )}
      </span>
      {/* Nearly every check is active, so only the others say what they are. */}
      {!item.isActive && <ActiveBadge isActive={false} />}
      <span className="flex shrink-0 items-center">
        <button
          type="button"
          aria-label={`Move ${item.name} up`}
          disabled={isFirst || moveCheck.isPending}
          onClick={() => move('up')}
          className="ws-icon-button"
        >
          <ArrowUpIcon aria-hidden="true" className="size-4" />
        </button>
        <button
          type="button"
          aria-label={`Move ${item.name} down`}
          disabled={isLast || moveCheck.isPending}
          onClick={() => move('down')}
          className="ws-icon-button"
        >
          <ArrowDownIcon aria-hidden="true" className="size-4" />
        </button>
        <RowMenu
          label={`More for ${item.name}`}
          items={[
            { label: 'Edit', onSelect: () => onEdit(item) },
            {
              label: switchLabel,
              isDanger: item.isActive,
              onSelect: () => onSetActive(item),
            },
          ]}
        />
      </span>
    </li>
  );
}

export default function ChecklistPage() {
  const checklist = useChecklist();
  const { get, change } = useListParams({ key: '', isDown: false });
  const search = useCallback((q) => change({ q }), [change]);
  // A new check is an empty object; null means the dialog is closed.
  const [edited, setEdited] = useState(null);
  const [switched, setSwitched] = useState(null);
  const [message, setMessage] = useState(null);

  let items = [];
  if (checklist.data) {
    items = checklist.data;
  }

  const text = get('q');
  const category = get('category');

  // The checks that match the search and the category. place is where a check stands in the whole
  // list, also when a filter hides the others.
  const found = [];
  const categories = [];
  let activeCount = 0;
  for (let place = 0; place < items.length; place++) {
    const item = items[place];

    if (item.isActive) {
      activeCount += 1;
    }
    if (!categories.includes(item.category)) {
      categories.push(item.category);
    }

    let isCategoryMatch = true;
    if (category) {
      isCategoryMatch = item.category === category;
    }
    let isTextMatch = true;
    if (text) {
      isTextMatch = matches(item.name, text);
    }
    if (isCategoryMatch && isTextMatch) {
      found.push({ item, place });
    }
  }

  const categoryOptions = [{ value: '', label: 'All categories' }];
  for (const name of categories) {
    categoryOptions.push({ value: name, label: name });
  }

  function clear() {
    change({ q: '', category: '' });
  }

  let headerText = 'Inspectors answer them in this order.';
  if (checklist.data) {
    headerText = `${activeCount} active checks. ${headerText}`;
  }

  let onClear;
  if (text || category) {
    onClear = clear;
  }

  let dialogTitle = 'Add a check';
  let saveLabel = 'Add check';
  let savedMessage = 'Check added.';
  if (edited && edited.id) {
    dialogTitle = 'Edit check';
    saveLabel = 'Save changes';
    savedMessage = 'Check saved.';
  }

  function finish(text) {
    setEdited(null);
    setSwitched(null);
    setMessage(text);
  }

  return (
    <div>
      <title>Inspection checklist | AK Motors</title>
      <PageHeader
        title="Inspection checklist"
        text={headerText}
        actions={
          <Button variant="accent" onClick={() => setEdited({})}>
            <PlusIcon weight="bold" aria-hidden="true" className="size-4" />
            Add check
          </Button>
        }
      />
      {checklist.isPending && (
        <div className="ws-card">
          <TableSkeleton label="Loading the checklist." />
        </div>
      )}
      {checklist.isError && (
        <div className="ws-card">
          <TableError message={checklist.error.message} onRetry={checklist.refetch} />
        </div>
      )}
      {checklist.isSuccess && (
        <div className="ws-card mb-5">
          <Toolbar onClear={onClear}>
            <SearchField
              label="Search checks"
              placeholder="Name of a check"
              value={text}
              onSearch={search}
            />
            <FilterSelect
              label="Category"
              value={category}
              onChange={(value) => change({ category: value })}
              options={categoryOptions}
            />
          </Toolbar>
          {found.length === 0 && <TableEmpty message="No checks match these filters." />}
        </div>
      )}
      <div className="flex flex-col gap-5">
        {groupByCategory(found).map((group) => {
          let checkWord = 'checks';
          if (group.entries.length === 1) {
            checkWord = 'check';
          }

          return (
            <Section
              key={`${group.category}-${group.entries[0].place}`}
              title={group.category}
              actions={
                <span className="text-(length:--ws-note) text-muted tabular-nums">
                  {group.entries.length} {checkWord}
                </span>
              }
              isFlush
            >
              <ol className="ws-rows">
                {group.entries.map(({ item, place }) => (
                  <CheckRow
                    key={item.id}
                    item={item}
                    place={place}
                    isFirst={place === 0}
                    isLast={place === items.length - 1}
                    onEdit={setEdited}
                    onSetActive={setSwitched}
                  />
                ))}
              </ol>
            </Section>
          );
        })}
      </div>
      {edited && (
        <Dialog isOpen onClose={() => setEdited(null)} title={dialogTitle}>
          <RowForm
            schema={checklistItemSchema}
            fields={FIELDS}
            startValues={{ category: textOf(edited.category), name: textOf(edited.name) }}
            listName="checklist"
            path="/checklist-items"
            rowId={edited.id}
            saveLabel={saveLabel}
            onSaved={() => finish(savedMessage)}
            onCancel={() => setEdited(null)}
          />
        </Dialog>
      )}
      {switched && (
        <ActiveDialog
          listName="checklist"
          path="/checklist-items"
          row={switched}
          warning="New inspections do not ask for this check. Finished inspections keep their results."
          reactivateNote="New inspections ask for this check again."
          onClose={() => setSwitched(null)}
          onDone={finish}
        />
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
