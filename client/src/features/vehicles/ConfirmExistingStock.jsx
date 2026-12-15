import { zodResolver } from '@hookform/resolvers/zod';
import { confirmExistingStockSchema } from '@v360/shared/schemas';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Field } from '../../components/ui.jsx';
import { useConfirmExistingStock } from './vehicleHooks.js';

export default function ConfirmExistingStock({ vehicle, onSaved }) {
  const confirmStock = useConfirmExistingStock(vehicle.id);
  const [isOpen, setIsOpen] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(confirmExistingStockSchema),
    defaultValues: { sellingPrice: '' },
  });

  function closeDialog() {
    confirmStock.reset();
    setIsOpen(false);
  }

  function sendForm(form) {
    confirmStock.mutate(form, {
      onSuccess: () => {
        setIsOpen(false);
        onSaved('Existing stock confirmed. The vehicle is ready for sale.');
      },
    });
  }

  return (
    <>
      <Button variant="accent" onClick={() => setIsOpen(true)}>
        Confirm and set price
      </Button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title="Confirm existing stock">
        <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <p>
            This vehicle was in the showroom before the system. It is not inspected. After you
            confirm it, it is listed for sale.
          </p>
          <Field
            label="Selling price in rupees"
            inputMode="numeric"
            placeholder="e.g. 2650000"
            error={errors.sellingPrice?.message}
            {...register('sellingPrice')}
          />
          <FormError error={confirmStock.error} />
          <FormActions>
            <Button variant="secondary" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isBusy={confirmStock.isPending}>
              {confirmStock.isPending ? 'Saving…' : 'Confirm and list'}
            </Button>
          </FormActions>
        </form>
      </Dialog>
    </>
  );
}
