import { zodResolver } from '@hookform/resolvers/zod';
import { priceChangeSchema } from '@v360/shared/schemas';
import { AlertCircle, Tag } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { Button, Field, Textarea } from '../../components/ui.jsx';
import { formatPrice } from '../../lib/format.js';
import { useChangePrice } from './vehicleHooks.js';

// UC-30: the manager changes the selling price of a listed car, with a reason.
export default function ChangePrice({ vehicle, onSaved }) {
  const changePrice = useChangePrice(vehicle.id);
  const [isOpen, setIsOpen] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(priceChangeSchema),
    defaultValues: { newPrice: '', reason: '' },
  });

  function closeDialog() {
    changePrice.reset();
    setIsOpen(false);
  }

  function sendForm(form) {
    changePrice.mutate(form, {
      onSuccess: () => {
        setIsOpen(false);
        reset();
        onSaved('Price changed.');
      },
    });
  }

  return (
    <>
      <Button
        variant="accent"
        onClick={() => setIsOpen(true)}
        className="min-h-[38px] px-4 text-[13.5px]"
      >
        <Tag aria-hidden="true" className="size-4 shrink-0" />
        <span>Change price</span>
      </Button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title="Change the selling price">
        <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <p className="rounded-xl border border-line bg-paper/55 px-3.5 py-2.5 text-[14px] font-semibold text-petrol">
            The price now is {formatPrice(vehicle.sellingPrice)}.
          </p>
          <Field
            label="New price in rupees"
            inputMode="numeric"
            placeholder="e.g. 4300000"
            error={errors.newPrice?.message}
            {...register('newPrice')}
          />
          <Textarea
            label="Reason"
            hint="Staff see it in the history of the car."
            placeholder="Write why the price changed…"
            error={errors.reason?.message}
            {...register('reason')}
          />
          {changePrice.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{changePrice.error.message}</span>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              variant="accent"
              isBusy={changePrice.isPending}
              className="flex-1 sm:flex-none"
            >
              {changePrice.isPending ? 'Saving…' : 'Save new price'}
            </Button>
            <Button variant="secondary" onClick={closeDialog} className="flex-1 sm:flex-none">
              Go back
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
