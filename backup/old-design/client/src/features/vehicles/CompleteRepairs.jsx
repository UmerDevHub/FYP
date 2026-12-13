import { AlertCircle, Check, CheckCircle2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Dialog } from '../../components/feedback.jsx';
import { Button } from '../../components/ui.jsx';
import { useCompleteRepairs } from './repairHooks.js';

// FR-AC-06: the car becomes Ready for sale. With no item saved, a dialog asks first.
export default function CompleteRepairs({ vehicleId, hasItems }) {
  const navigate = useNavigate();
  const completeRepairs = useCompleteRepairs(vehicleId);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  function closeDialog() {
    completeRepairs.reset();
    setIsDialogOpen(false);
  }

  function sendComplete(confirmNoWork) {
    completeRepairs.mutate(confirmNoWork, {
      onSuccess: () => {
        navigate('/staff/vehicles', { state: { message: 'Car is now ready for sale.' } });
      },
    });
  }

  function handleComplete() {
    if (hasItems) {
      sendComplete(false);
    } else {
      setIsDialogOpen(true);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-pass" />
          <div>
            <h2 className="font-heading text-[16px] font-bold text-petrol">Finish</h2>
            <p className="mt-0.5 text-[13.5px] text-muted">
              When all the work is done, mark it complete. The car becomes Ready for sale.
            </p>
          </div>
        </div>
        <Button
          variant="accent"
          isBusy={completeRepairs.isPending}
          onClick={handleComplete}
          className="w-full shrink-0 sm:w-auto"
        >
          <Check aria-hidden="true" className="size-4 shrink-0" />
          <span>Mark work complete</span>
        </Button>
      </div>
      {completeRepairs.isError && !isDialogOpen && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{completeRepairs.error.message}</span>
        </div>
      )}
      <Dialog
        isOpen={isDialogOpen}
        onClose={closeDialog}
        title="No repair cost is saved. Was any work needed?"
      >
        <div className="flex items-center gap-3">
          <TriangleAlert aria-hidden="true" className="size-8 shrink-0 text-amber" />
          <p className="text-[14px] text-muted">
            Confirm if the car is ready for sale without any recorded repair cost.
          </p>
        </div>
        {completeRepairs.isError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{completeRepairs.error.message}</span>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            variant="accent"
            isBusy={completeRepairs.isPending}
            onClick={() => sendComplete(true)}
            className="flex-1 sm:flex-none"
          >
            No work was needed
          </Button>
          <Button variant="secondary" onClick={closeDialog} className="flex-1 sm:flex-none">
            Go back
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
