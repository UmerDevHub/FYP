import { zodResolver } from '@hookform/resolvers/zod';
import { repairCostSchema } from '@v360/shared/schemas';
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
    <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-4 flex flex-col gap-4">
      <Field
        label="What was repaired"
        hint="For example: Rear bumper painted."
        error={errors.description?.message}
        {...register('description')}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          label="Vendor"
          hint="Who did the work."
          error={errors.vendor?.message}
          {...register('vendor')}
        />
        <Field
          label="Amount (PKR)"
          hint="For example 15000."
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
      </div>
      {addRepair.isError && (
        <p role="alert" className="font-semibold text-fail">
          {addRepair.error.message}
        </p>
      )}
      <Button type="submit" isBusy={addRepair.isPending}>
        Add repair cost
      </Button>
    </form>
  );
}
