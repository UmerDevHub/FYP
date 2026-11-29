import { checklistItemSchema } from '@v360/shared/schemas';
import { useState } from 'react';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import Table from '../../components/Table.jsx';
import { Dialog, Toast } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import ActiveBadge from './ActiveBadge.jsx';
import ActiveButton from './ActiveButton.jsx';
import { useChecklist, useMoveCheck } from './adminHooks.js';
import RowForm from './RowForm.jsx';

const FIELDS = [
  { name: 'category', label: 'Category' },
  { name: 'name', label: 'Check' },
];

function CheckRow({ item, isFirst, isLast, onEdit }) {
  const moveCheck = useMoveCheck();

  function move(direction) {
    moveCheck.mutate({ id: item.id, direction });
  }

  return (
    <tr>
      <td>{item.category}</td>
      <td className="font-semibold">{item.name}</td>
      <td>
        <ActiveBadge isActive={item.isActive} />
      </td>
      <td>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            aria-label={`Move ${item.name} up`}
            disabled={isFirst || moveCheck.isPending}
            onClick={() => move('up')}
          >
            Up
          </Button>
          <Button
            variant="secondary"
            aria-label={`Move ${item.name} down`}
            disabled={isLast || moveCheck.isPending}
            onClick={() => move('down')}
          >
            Down
          </Button>
          <Button variant="secondary" onClick={() => onEdit(item)}>
            Edit
          </Button>
          <ActiveButton
            listName="checklist"
            path="/checklist-items"
            row={item}
            name={item.name}
            warning="New inspections do not ask for this check. Finished inspections keep their results."
          />
        </div>
      </td>
    </tr>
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Inspection checklist</h1>
        <Button onClick={() => setEditedItem({})}>Add check</Button>
      </div>
      {checklist.isPending && <LoadingText>Loading the checklist.</LoadingText>}
      {checklist.isError && (
        <LoadError message={checklist.error.message} onRetry={checklist.refetch} />
      )}
      {checklist.isSuccess && (
        <Table
          head={
            <>
              <th>Category</th>
              <th>Check</th>
              <th>Status</th>
              <th>Actions</th>
            </>
          }
        >
          {checklist.data.map((item, place) => (
            <CheckRow
              key={item.id}
              item={item}
              isFirst={place === 0}
              isLast={place === checklist.data.length - 1}
              onEdit={setEditedItem}
            />
          ))}
        </Table>
      )}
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
