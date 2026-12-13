import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleEditSchema } from '@v360/shared/schemas';
import { AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button, Field, Select, Textarea } from '../../components/ui.jsx';
import { BODY_OPTIONS, FUEL_OPTIONS, TRANSMISSION_OPTIONS } from '../../lib/carOptions.js';
import { useEditVehicle } from './vehicleHooks.js';

// FR-SS-03: sales staff change the details and the description. There is no price box here.
export default function VehicleEditForm({ vehicle, onSaved }) {
  const editVehicle = useEditVehicle(vehicle.id);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(vehicleEditSchema),
    defaultValues: {
      make: vehicle.make,
      model: vehicle.model,
      year: String(vehicle.year),
      mileageKm: String(vehicle.mileageKm),
      fuelType: vehicle.fuelType,
      transmission: vehicle.transmission,
      colour: vehicle.colour,
      variant: vehicle.variant ?? '',
      bodyType: vehicle.bodyType ?? '',
      engineCc: vehicle.engineCc ?? '',
      description: vehicle.description ?? '',
    },
  });

  function sendForm(form) {
    editVehicle.mutate(form, { onSuccess: () => onSaved('Car details saved.') });
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-4 flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Make" error={errors.make?.message} {...register('make')} />
        <Field label="Model" error={errors.model?.message} {...register('model')} />
        <Field
          label="Year"
          inputMode="numeric"
          error={errors.year?.message}
          {...register('year')}
        />
        <Field
          label="Mileage in km"
          inputMode="numeric"
          error={errors.mileageKm?.message}
          {...register('mileageKm')}
        />
        <Select
          label="Fuel"
          options={FUEL_OPTIONS}
          error={errors.fuelType?.message}
          {...register('fuelType')}
        />
        <Select
          label="Transmission"
          options={TRANSMISSION_OPTIONS}
          error={errors.transmission?.message}
          {...register('transmission')}
        />
        <Field label="Colour" error={errors.colour?.message} {...register('colour')} />
        <Field
          label="Variant (optional)"
          error={errors.variant?.message}
          {...register('variant')}
        />
        <Select
          label="Body type (optional)"
          options={BODY_OPTIONS}
          error={errors.bodyType?.message}
          {...register('bodyType')}
        />
        <Field
          label="Engine in cc (optional)"
          inputMode="numeric"
          error={errors.engineCc?.message}
          {...register('engineCc')}
        />
      </div>
      <Textarea
        label="Description"
        hint="Buyers read this on the car page."
        error={errors.description?.message}
        {...register('description')}
      />
      {editVehicle.isError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{editVehicle.error.message}</span>
        </div>
      )}
      <Button
        type="submit"
        variant="accent"
        isBusy={editVehicle.isPending}
        className="w-full sm:w-auto sm:self-start"
      >
        {editVehicle.isPending ? 'Saving…' : 'Save car details'}
      </Button>
    </form>
  );
}
