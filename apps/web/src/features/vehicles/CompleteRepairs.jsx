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
    <section className="mt-8 border-t border-line pt-6">
      {completeRepairs.isError && (
        <p role="alert" className="mb-4 font-semibold text-fail">
          {completeRepairs.error.message}
        </p>
      )}
      <Button isBusy={completeRepairs.isPending} onClick={handleComplete}>
        Mark work complete
      </Button>
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title="No repair cost is saved. Was any work needed?"
      >
        {completeRepairs.isError && (
          <p role="alert" className="mb-4 font-semibold text-fail">
            {completeRepairs.error.message}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button isBusy={completeRepairs.isPending} onClick={() => sendComplete(true)}>
            No work was needed
          </Button>
          <Button variant="secondary" onClick={() => setIsDialogOpen(false)}>
            Go back
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
