import { zodResolver } from '@hookform/resolvers/zod';
import { decisionRemarksSchema } from '@v360/shared/schemas';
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

  function sendForm(form) {
    decide.mutate(form, { onSuccess: onClose });
  }

  return (
    <Dialog isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
        <Textarea
          label="Remarks"
          hint={hint}
          error={errors.remarks?.message}
          {...register('remarks')}
        />
        {decide.isError && (
          <p role="alert" className="font-semibold text-fail">
            {decide.error.message}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" variant="danger" isBusy={decide.isPending}>
            {buttonLabel}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Go back
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
