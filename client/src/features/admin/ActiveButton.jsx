import { AlertCircle, Ban, CheckCircle2, RotateCcw, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { Dialog } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { useSetActive } from './adminHooks.js';

// Deactivate (with a question first) or reactivate one row: a user, a branch or a check.
export default function ActiveButton({ listName, path, row, name, warning, reactivateNote }) {
  const setActive = useSetActive(listName, path);
  const [isOpen, setIsOpen] = useState(false);

  const label = row.isActive ? 'Deactivate' : 'Reactivate';

  function closeDialog() {
    setIsOpen(false);
    setActive.reset();
  }

  function confirmChange() {
    setActive.mutate({ id: row.id, isActive: !row.isActive }, { onSuccess: closeDialog });
  }

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setIsOpen(true)}
        className={`min-h-[36px] w-full px-3 text-[13px] font-semibold md:w-auto ${
          // "!" so the red or green wins over the plain button's dark words.
          row.isActive
            ? 'border-fail/35 text-fail! hover:bg-fail/10!'
            : 'border-pass/35 text-pass! hover:bg-pass/10!'
        }`}
      >
        {row.isActive ? (
          <Ban aria-hidden="true" className="size-3.5 shrink-0" />
        ) : (
          <RotateCcw aria-hidden="true" className="size-3.5 shrink-0" />
        )}
        <span>{label}</span>
      </Button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title={`${label} ${name}?`}>
        {row.isActive ? (
          <div className="flex items-start gap-3">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-7 shrink-0 text-amber" />
            <p className="text-[14.5px] leading-snug text-ink">{warning}</p>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <CheckCircle2 aria-hidden="true" className="size-7 shrink-0 text-pass" />
            <p className="text-[14.5px] leading-snug text-ink">
              {reactivateNote ?? 'This item can be used again.'}
            </p>
          </div>
        )}
        {setActive.isError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-3 text-[13.5px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <span>{setActive.error.message}</span>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant={row.isActive ? 'danger' : 'accent'}
            isBusy={setActive.isPending}
            onClick={confirmChange}
            className="flex-1 sm:flex-none"
          >
            {label}
          </Button>
          <Button variant="secondary" onClick={closeDialog} className="flex-1 sm:flex-none">
            {row.isActive ? 'Go back' : 'Cancel'}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
