import { ClipboardTextIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { FormError } from '../../components/staff/FormParts.jsx';
import Section from '../../components/staff/Section.jsx';
import { Button } from '../../components/ui.jsx';
import DecisionDialog from './DecisionDialog.jsx';
import { useDecideInspection } from './inspectionHooks.js';

// The car belongs to a customer: no acquisition and no price. Approving releases the report; it can only be returned.
export default function OwnCarReviewPanel({ inspection, onMessage }) {
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const approve = useDecideInspection(inspection.id, 'approve-own-car');

  function sendApproval() {
    approve.mutate(undefined, {
      onSuccess: () => onMessage('Approved. The customer can read the report now.'),
    });
  }

  return (
    <Section title="Your decision" Icon={ClipboardTextIcon} tone="brand">
      <div className="flex flex-col gap-3">
        <p>
          This is the car of a customer. When you approve, the customer is told and can read the
          report and download the PDF.
        </p>
        <FormError error={approve.error} />
        <Button variant="accent" isBusy={approve.isPending} onClick={sendApproval}>
          {approve.isPending ? 'Approving…' : 'Approve and release the report'}
        </Button>
        <Button variant="secondary" onClick={() => setIsReturnOpen(true)}>
          Return to the inspector
        </Button>
      </div>
      {isReturnOpen && (
        <DecisionDialog
          inspectionId={inspection.id}
          decision="return"
          onDone={onMessage}
          onClose={() => setIsReturnOpen(false)}
        />
      )}
    </Section>
  );
}
