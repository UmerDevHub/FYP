import { zodResolver } from '@hookform/resolvers/zod';
import { confirmExistingStockSchema } from '@v360/shared/schemas';
import { AlertCircle, BadgeCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog } from '../../components/feedback.jsx';
import { Button, Field } from '../../components/ui.jsx';
import { useConfirmExistingStock } from './vehicleHooks.js';

// UC-26: the manager confirms a car that was in the showroom before the system and sets its price.
// The car skips the inspection and becomes Ready for sale.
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
        onSaved('Existing stock confirmed. The car is ready for sale.');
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
        <BadgeCheck aria-hidden="true" className="size-4 shrink-0" />
        <span>Confirm and set price</span>
      </Button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title="Confirm existing stock">
        <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <p className="text-[14px] text-ink">
            This car was in the showroom before the system. It is not inspected. After you confirm
            it, it is listed for sale.
          </p>
          <Field
            label="Selling price in rupees"
            inputMode="numeric"
            placeholder="e.g. 2650000"
            error={errors.sellingPrice?.message}
            {...register('sellingPrice')}
          />
          {confirmStock.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{confirmStock.error.message}</span>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              variant="accent"
              isBusy={confirmStock.isPending}
              className="flex-1 sm:flex-none"
            >
              {confirmStock.isPending ? 'Saving…' : 'Confirm and list'}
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
