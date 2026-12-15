import { zodResolver } from '@hookform/resolvers/zod';
import { decisionRemarksSchema } from '@v360/shared/schemas';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Textarea } from '../../components/ui.jsx';
import { useDecideInspection } from './inspectionHooks.js';

// Returning and rejecting both need remarks. Only rejecting is final, so only it has the red button.
const DECISIONS = {
  return: {
    title: 'Return this inspection?',
    hint: 'The inspector sees these remarks and can change the inspection.',
    buttonLabel: 'Return inspection',
    variant: 'accent',
    doneText: 'Inspection returned. The inspector has been told.',
  },
  reject: {
    title: 'Reject this car?',
    hint: 'Write why the car is refused. This cannot be undone.',
    buttonLabel: 'Reject car',
    variant: 'danger',
    doneText: 'The car is rejected.',
  },
};

export default function DecisionDialog({ inspectionId, decision, onDone, onClose }) {
  const { title, hint, buttonLabel, variant, doneText } = DECISIONS[decision];
  const decide = useDecideInspection(inspectionId, decision);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(decisionRemarksSchema) });

  function sendForm(form) {
    decide.mutate(form, { onSuccess: () => onDone(doneText) });
  }

  return (
    <Dialog isOpen onClose={onClose} title={title}>
      <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
        <Textarea
          label="Remarks"
          hint={hint}
          error={errors.remarks?.message}
          {...register('remarks')}
        />
        <FormError error={decide.error} />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant={variant} isBusy={decide.isPending}>
            {buttonLabel}
          </Button>
        </FormActions>
      </form>
    </Dialog>
  );
}
