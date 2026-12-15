import { zodResolver } from '@hookform/resolvers/zod';
import { repairCostSchema } from '@v360/shared/schemas';
import { useForm } from 'react-hook-form';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import Section from '../../components/staff/Section.jsx';
import { Button, Field } from '../../components/ui.jsx';
import { useAddRepair } from './repairHooks.js';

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
    <Section title="Add a repair cost">
      <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
        <Field
          label="What was repaired"
          hint="For example: rear bumper painted."
          error={errors.description?.message}
          {...register('description')}
        />
        <Field
          label="Vendor"
          hint="Who did the work."
          error={errors.vendor?.message}
          {...register('vendor')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Amount in rupees"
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
        <FormError error={addRepair.error} />
        <FormActions>
          <Button type="submit" variant="primary" isBusy={addRepair.isPending}>
            {addRepair.isPending ? 'Adding…' : 'Add repair cost'}
          </Button>
        </FormActions>
      </form>
    </Section>
  );
}
