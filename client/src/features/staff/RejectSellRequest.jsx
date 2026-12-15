import { zodResolver } from '@hookform/resolvers/zod';
import { rejectSellRequestSchema } from '@v360/shared/schemas';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Textarea } from '../../components/ui.jsx';
import { useRejectSellRequest } from './staffHooks.js';

export default function RejectSellRequest({ sellRequest, onClose, onDone }) {
  const rejectRequest = useRejectSellRequest();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(rejectSellRequestSchema) });

  function sendForm(form) {
    rejectRequest.mutate({ id: sellRequest.id, body: form }, { onSuccess: onDone });
  }

  return (
    <Dialog isOpen onClose={onClose} title="Reject this sell request?">
      <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
        <p>
          {sellRequest.year} {sellRequest.make} {sellRequest.model}, from {sellRequest.customerName}
          .
        </p>
        <Textarea
          label="Reason"
          hint="The customer reads this."
          error={errors.reason?.message}
          {...register('reason')}
        />
        <FormError error={rejectRequest.error} />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" isBusy={rejectRequest.isPending}>
            {rejectRequest.isPending ? 'Rejecting…' : 'Reject request'}
          </Button>
        </FormActions>
      </form>
    </Dialog>
  );
}
