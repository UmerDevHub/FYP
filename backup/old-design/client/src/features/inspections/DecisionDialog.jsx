import { zodResolver } from '@hookform/resolvers/zod';
import { decisionRemarksSchema } from '@v360/shared/schemas';
import { AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { Button, Textarea } from '../../components/ui.jsx';
import { useDecideInspection } from './inspectionHooks.js';

// FR-BM-02: returning and rejecting both need remarks, so both use this dialog.
// decision is 'return' or 'reject'.
export default function DecisionDialog({
  inspectionId,
  decision,
  title,
  hint,
  buttonLabel,
  isOpen,
  onClose,
}) {
  const decide = useDecideInspection(inspectionId, decision);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(decisionRemarksSchema) });

  function closeDialog() {
    decide.reset();
    onClose();
  }

  function sendForm(form) {
    decide.mutate(form, { onSuccess: closeDialog });
  }

  return (
    <Dialog isOpen={isOpen} onClose={closeDialog} title={title}>
      <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
        <Textarea
          label="Remarks"
          hint={hint}
          error={errors.remarks?.message}
          {...register('remarks')}
        />
        {decide.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{decide.error.message}</span>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            variant="danger"
            isBusy={decide.isPending}
            className="flex-1 sm:flex-none"
          >
            {buttonLabel}
          </Button>
          <Button variant="secondary" onClick={closeDialog} className="flex-1 sm:flex-none">
            Go back
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
