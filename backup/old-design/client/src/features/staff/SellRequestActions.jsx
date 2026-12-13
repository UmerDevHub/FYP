import { zodResolver } from '@hookform/resolvers/zod';
import { ROLE, SELL_REQUEST_STATUS } from '@v360/shared/constants';
import { rejectSellRequestSchema } from '@v360/shared/schemas';
import { AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { Dialog } from '../../components/feedback.jsx';
import { Button, Textarea } from '../../components/ui.jsx';
import { useAcceptSellRequest, useRejectSellRequest } from './staffHooks.js';

function RejectDialog({ sellRequest, isOpen, onClose }) {
  const rejectRequest = useRejectSellRequest();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(rejectSellRequestSchema) });

  function closeDialog() {
    rejectRequest.reset();
    onClose();
  }

  function sendForm(form) {
    rejectRequest.mutate({ id: sellRequest.id, body: form }, { onSuccess: closeDialog });
  }

  return (
    <Dialog isOpen={isOpen} onClose={closeDialog} title="Reject this sell request?">
      <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
        <Textarea
          label="Reason"
          hint="The customer sees this reason."
          error={errors.reason?.message}
          {...register('reason')}
        />
        {rejectRequest.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{rejectRequest.error.message}</span>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            variant="danger"
            isBusy={rejectRequest.isPending}
            className="flex-1 sm:flex-none"
          >
            {rejectRequest.isPending ? 'Rejecting…' : 'Reject request'}
          </Button>
          <Button variant="secondary" onClick={closeDialog} className="flex-1 sm:flex-none">
            Go back
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

// The buttons on one row: the manager decides a pending request (FR-BM-01); sales staff record
// the arrival of an accepted one (FR-SS-01).
export default function SellRequestActions({ sellRequest, role }) {
  const acceptRequest = useAcceptSellRequest();
  const [isRejectOpen, setIsRejectOpen] = useState(false);

  const isPending = sellRequest.status === SELL_REQUEST_STATUS.PENDING;
  const isAccepted = sellRequest.status === SELL_REQUEST_STATUS.ACCEPTED;

  if (role === ROLE.BRANCH_MANAGER && isPending) {
    return (
      <div className="flex flex-col gap-2 md:items-end">
        <div className="grid grid-cols-2 gap-2.5 md:flex md:flex-wrap">
          <Button
            variant="accent"
            isBusy={acceptRequest.isPending}
            onClick={() => acceptRequest.mutate({ id: sellRequest.id })}
            className="min-h-[38px] px-4 text-[13.5px]"
          >
            Accept
          </Button>
          <Button
            variant="secondary"
            onClick={() => setIsRejectOpen(true)}
            className="min-h-[38px] px-4 text-[13.5px]"
          >
            Reject
          </Button>
        </div>
        {acceptRequest.isError && (
          <p
            role="alert"
            className="flex items-center gap-1.5 text-[12.5px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{acceptRequest.error.message}</span>
          </p>
        )}
        <RejectDialog
          sellRequest={sellRequest}
          isOpen={isRejectOpen}
          onClose={() => setIsRejectOpen(false)}
        />
      </div>
    );
  }

  if (role === ROLE.SALES_STAFF && isAccepted) {
    return (
      <Link
        to={`/staff/arrivals/new?sellRequestId=${sellRequest.id}`}
        className="inline-flex min-h-[38px] w-full items-center justify-center rounded-xl bg-petrol px-4 font-heading text-[13.5px] font-bold text-paper shadow-2xs transition-[filter,scale] hover:brightness-115 md:w-auto"
      >
        Record arrival
      </Link>
    );
  }

  return null;
}
