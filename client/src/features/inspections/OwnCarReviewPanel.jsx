import { AlertCircle, Check, ShieldCheck, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui.jsx';
import DecisionDialog from './DecisionDialog.jsx';
import { useDecideInspection } from './inspectionHooks.js';

// UC-25 4c: the car belongs to a customer. There is no acquisition and no price: approving only
// releases the report to the customer. The car cannot be rejected, only returned.
export default function OwnCarReviewPanel({ inspection }) {
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const approve = useDecideInspection(inspection.id, 'approve-own-car');

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
      <div className="flex items-center gap-2 bg-petrol px-5 py-3.5 text-paper">
        <ShieldCheck aria-hidden="true" className="size-5 shrink-0 text-orange-400" />
        <h2 className="font-heading text-[16px] font-bold text-paper">Your decision</h2>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <p className="text-[14px] text-ink">
          This is the car of a customer. When you approve, the customer is told and can read the
          report and download the PDF.
        </p>
        {approve.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{approve.error.message}</span>
          </div>
        )}
        <Button
          variant="accent"
          isBusy={approve.isPending}
          onClick={() => approve.mutate()}
          className="w-full"
        >
          <Check aria-hidden="true" className="size-4 shrink-0" />
          <span>{approve.isPending ? 'Processing…' : 'Approve and release the report'}</span>
        </Button>
        <Button variant="secondary" onClick={() => setIsReturnOpen(true)} className="w-full">
          <Undo2 aria-hidden="true" className="size-4 shrink-0" />
          <span>Return to the inspector</span>
        </Button>
      </div>
      <DecisionDialog
        inspectionId={inspection.id}
        decision="return"
        title="Return this inspection?"
        hint="The inspector sees these remarks and can change the inspection."
        buttonLabel="Return inspection"
        isOpen={isReturnOpen}
        onClose={() => setIsReturnOpen(false)}
      />
    </section>
  );
}
