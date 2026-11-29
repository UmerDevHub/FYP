import { useState } from 'react';
import { Dialog } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { useSetActive } from './adminHooks.js';

// Deactivate (with a question first) or reactivate one row: a user, a branch or a check.
export default function ActiveButton({ listName, path, row, name, warning }) {
  const setActive = useSetActive(listName, path);
  const [isOpen, setIsOpen] = useState(false);

  let label = 'Reactivate';
  if (row.isActive) {
    label = 'Deactivate';
  }

  function confirmChange() {
    setActive.mutate(
      { id: row.id, isActive: !row.isActive },
      { onSuccess: () => setIsOpen(false) },
    );
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        {label}
      </Button>
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title={`${label} ${name}?`}>
        {row.isActive && <p>{warning}</p>}
        {setActive.isError && (
          <p role="alert" className="mt-4 font-semibold text-fail">
            {setActive.error.message}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button isBusy={setActive.isPending} onClick={confirmChange}>
            {label}
          </Button>
          <Button variant="secondary" onClick={() => setIsOpen(false)}>
            Go back
          </Button>
        </div>
      </Dialog>
    </>
  );
}
