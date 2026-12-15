import { Badge } from '../../components/ui.jsx';
import { ConfirmDialog } from '../../components/staff/FormParts.jsx';
import { useSetActive } from './adminHooks.js';

export function ActiveBadge({ isActive }) {
  return <Badge tone={isActive ? 'pass' : 'neutral'}>{isActive ? 'Active' : 'Inactive'}</Badge>;
}

// onDone gets the message to show afterwards.
export default function ActiveDialog({
  listName,
  path,
  row,
  warning,
  reactivateNote,
  onClose,
  onDone,
}) {
  const setActive = useSetActive(listName, path);
  const label = row.isActive ? 'Deactivate' : 'Reactivate';

  return (
    <ConfirmDialog
      title={`${label} ${row.name}?`}
      text={row.isActive ? warning : reactivateNote}
      confirmLabel={label}
      isDanger={row.isActive}
      mutation={setActive}
      onClose={onClose}
      onConfirm={() =>
        setActive.mutate(
          { id: row.id, isActive: !row.isActive },
          {
            onSuccess: () => onDone(`${row.name} is now ${row.isActive ? 'inactive' : 'active'}.`),
          },
        )
      }
    />
  );
}
