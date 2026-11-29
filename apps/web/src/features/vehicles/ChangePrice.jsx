import { zodResolver } from '@hookform/resolvers/zod';
import { priceChangeSchema } from '@v360/shared/schemas';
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
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        Change price
      </Button>
      <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} title="Change the selling price">
        <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <p>The price now is {formatPrice(vehicle.sellingPrice)}.</p>
          <Field
            label="New price in rupees"
            inputMode="numeric"
            error={errors.newPrice?.message}
            {...register('newPrice')}
          />
          <Textarea
            label="Reason"
            hint="Staff see it in the history of the car."
            error={errors.reason?.message}
            {...register('reason')}
          />
          {changePrice.isError && (
            <p role="alert" className="font-semibold text-fail">
              {changePrice.error.message}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" isBusy={changePrice.isPending}>
              Save new price
            </Button>
            <Button variant="secondary" onClick={() => setIsOpen(false)}>
              Go back
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
