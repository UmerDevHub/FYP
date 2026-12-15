import { zodResolver } from '@hookform/resolvers/zod';
import { priceChangeSchema } from '@v360/shared/schemas';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Field, Textarea } from '../../components/ui.jsx';
import { formatPrice } from '../../lib/format.js';
import { useChangePrice } from './vehicleHooks.js';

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
      <Button variant="accent" onClick={() => setIsOpen(true)}>
        Change price
      </Button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title="Change the selling price">
        <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <p>The price now is {formatPrice(vehicle.sellingPrice)}.</p>
          <Field
            label="New price in rupees"
            inputMode="numeric"
            placeholder="e.g. 4300000"
            error={errors.newPrice?.message}
            {...register('newPrice')}
          />
          <Textarea
            label="Reason"
            hint="Staff see it in the history of the vehicle."
            error={errors.reason?.message}
            {...register('reason')}
          />
          <FormError error={changePrice.error} />
          <FormActions>
            <Button variant="secondary" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isBusy={changePrice.isPending}>
              {changePrice.isPending ? 'Saving…' : 'Save new price'}
            </Button>
          </FormActions>
        </form>
      </Dialog>
    </>
  );
}
