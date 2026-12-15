import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ConfirmDialog } from '../../components/staff/FormParts.jsx';
import { Button } from '../../components/ui.jsx';
import { useCompleteRepairs } from './repairHooks.js';

export default function CompleteRepairs({ vehicleId, hasItems }) {
  const navigate = useNavigate();
  const completeRepairs = useCompleteRepairs(vehicleId);
  const [isOpen, setIsOpen] = useState(false);

  function closeDialog() {
    completeRepairs.reset();
    setIsOpen(false);
  }

  // The server wants to hear it when no work was needed.
  function sendComplete() {
    completeRepairs.mutate(!hasItems, {
      onSuccess: () =>
        navigate('/staff/vehicles', { state: { message: 'Vehicle is now ready for sale.' } }),
    });
  }

  return (
    <>
      <Button variant="accent" onClick={() => setIsOpen(true)}>
        Mark work complete
      </Button>
      {isOpen && (
        <ConfirmDialog
          title={hasItems ? 'Is all the work done?' : 'Was no work needed?'}
          text={
            hasItems
              ? 'The vehicle becomes ready for sale and buyers see it on the website. You cannot add repair costs after this.'
              : 'No repair cost is saved. The vehicle becomes ready for sale and buyers see it on the website.'
          }
          confirmLabel={hasItems ? 'Mark work complete' : 'No work was needed'}
          mutation={completeRepairs}
          onClose={closeDialog}
          onConfirm={sendComplete}
        />
      )}
    </>
  );
}
