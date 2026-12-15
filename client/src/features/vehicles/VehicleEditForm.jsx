import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleEditSchema } from '@v360/shared/schemas';
import { useForm } from 'react-hook-form';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Field, Select, Textarea } from '../../components/ui.jsx';
import { BODY_OPTIONS, FUEL_OPTIONS, TRANSMISSION_OPTIONS } from '../../lib/carOptions.js';
import { useEditVehicle } from './vehicleHooks.js';
import { textOf } from '../../lib/format.js';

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
      variant: textOf(vehicle.variant),
      bodyType: textOf(vehicle.bodyType),
      engineCc: textOf(vehicle.engineCc),
      description: textOf(vehicle.description),
    },
  });

  let buttonText = 'Save changes';
  if (editVehicle.isPending) {
    buttonText = 'Saving…';
  }

  function sendForm(form) {
    editVehicle.mutate(form, { onSuccess: () => onSaved('Vehicle details saved.') });
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
        hint="Buyers read this on the website."
        error={errors.description?.message}
        {...register('description')}
      />
      <FormError error={editVehicle.error} />
      <FormActions>
        <Button type="submit" variant="accent" isBusy={editVehicle.isPending}>
          {buttonText}
        </Button>
      </FormActions>
    </form>
  );
}
