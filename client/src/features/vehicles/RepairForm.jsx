import { zodResolver } from '@hookform/resolvers/zod';
import { repairCostSchema } from '@v360/shared/schemas';
import { AlertCircle, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button, Field } from '../../components/ui.jsx';
import { useAddRepair } from './repairHooks.js';

// FR-AC-07: description, vendor, amount and date of one repair.
export default function RepairForm({ vehicleId }) {
  const addRepair = useAddRepair(vehicleId);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(repairCostSchema),
    defaultValues: { description: '', vendor: '', amount: '', incurredOn: '' },
  });

  function sendForm(form) {
    addRepair.mutate(form, { onSuccess: () => reset() });
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-2xs">
      <h2 className="border-b border-line/70 pb-3 font-heading text-[16px] font-bold text-petrol">
        Add a repair cost
      </h2>
      <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-4 flex flex-col gap-3.5">
        <Field
          label="What was repaired"
          hint="For example: Rear bumper painted."
          placeholder="For example: Rear bumper painted."
          error={errors.description?.message}
          {...register('description')}
        />
        <Field
          label="Vendor"
          hint="Who did the work."
          placeholder="Who did the work."
          error={errors.vendor?.message}
          {...register('vendor')}
        />
        <Field
          label="Amount (PKR)"
          hint="For example 15000."
          placeholder="For example 15000."
          inputMode="decimal"
          error={errors.amount?.message}
          {...register('amount')}
        />
        <Field
          label="Date of the work"
          type="date"
          error={errors.incurredOn?.message}
          {...register('incurredOn')}
        />
        {addRepair.isError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{addRepair.error.message}</span>
          </div>
        )}
        <Button type="submit" variant="accent" isBusy={addRepair.isPending} className="mt-1 w-full">
          <Plus aria-hidden="true" className="size-4 shrink-0" />
          <span>{addRepair.isPending ? 'Adding…' : 'Add repair cost'}</span>
        </Button>
      </form>
    </section>
  );
}
