import { zodResolver } from '@hookform/resolvers/zod';
import { arrivalSchema, existingStockSchema } from '@v360/shared/schemas';
import { AlertCircle, ArrowLeft, CarFront, FileText, Fuel } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { Button, Field, Select, Textarea } from '../../components/ui.jsx';
import { PlateBadge } from '../../components/vehicle.jsx';
import { BODY_OPTIONS, FUEL_OPTIONS, TRANSMISSION_OPTIONS } from '../../lib/carOptions.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import AcquisitionSection from './AcquisitionSection.jsx';
import FormSection from './FormSection.jsx';
import { useRecordArrival } from './staffHooks.js';

// The form itself. startValues come from the sell request, or are empty for a walk-in.
// isExistingStock (FR-SS-01) adds the arrival date and the acquisition, and sends the car to the
// manager to confirm instead of to an inspection.
export default function ArrivalForm({ sellRequestId, startValues, isExistingStock = false }) {
  const navigate = useNavigate();
  const recordArrival = useRecordArrival(isExistingStock);
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isExistingStock ? existingStockSchema : arrivalSchema),
    defaultValues: startValues,
  });
  const registrationNo = watch('registrationNo');
  const acquisitionType = watch('acquisitionType');
  const submitLabel = isExistingStock ? 'Record existing stock' : 'Record arrival';
  const fromRequestBadge = sellRequestId ? 'From the request' : undefined;

  function sendForm(form) {
    recordArrival.mutate(
      { ...form, sellRequestId },
      {
        onSuccess: (answer) => {
          const car = answer.data;
          if (isExistingStock) {
            navigate(`/staff/vehicles/${car.id}`);
            return;
          }
          const message = `Arrival recorded. The ${car.year} ${car.make} ${car.model} is now Received.`;
          navigate('/staff/sell-requests?status=accepted', { state: { message } });
        },
        onError: (error) => showServerFieldErrors(error, setError),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-6 flex flex-col gap-5">
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
        <FormSection icon={CarFront} title="The car">
          <Field
            label="Make"
            badge={fromRequestBadge}
            placeholder="e.g. Toyota"
            error={errors.make?.message}
            {...register('make')}
          />
          <Field
            label="Model"
            badge={fromRequestBadge}
            placeholder="e.g. Corolla"
            error={errors.model?.message}
            {...register('model')}
          />
          <Field
            label="Year"
            badge={fromRequestBadge}
            inputMode="numeric"
            placeholder="e.g. 2019"
            error={errors.year?.message}
            {...register('year')}
          />
          <Field
            label="Mileage in km"
            badge={fromRequestBadge}
            inputMode="numeric"
            placeholder="e.g. 50000"
            error={errors.mileageKm?.message}
            {...register('mileageKm')}
          />
          <Field
            label="Colour"
            placeholder="e.g. White"
            error={errors.colour?.message}
            {...register('colour')}
          />
          <Select
            label="Body type (optional)"
            options={BODY_OPTIONS}
            error={errors.bodyType?.message}
            {...register('bodyType')}
          />
        </FormSection>

        <FormSection icon={Fuel} title="Engine and fuel">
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
          <Field
            label="Engine in cc (optional)"
            inputMode="numeric"
            placeholder="e.g. 1500"
            error={errors.engineCc?.message}
            {...register('engineCc')}
          />
          <Field
            label="Variant (optional)"
            placeholder="e.g. VTi"
            error={errors.variant?.message}
            {...register('variant')}
          />
        </FormSection>

        <FormSection icon={FileText} title="Papers">
          <Field
            label="Chassis number"
            placeholder="Enter chassis number"
            error={errors.chassisNo?.message}
            {...register('chassisNo')}
          />
          <Field
            label="Registration number"
            hint="As on the number plate, for example LEA-1234."
            placeholder="e.g. LEA-1234"
            error={errors.registrationNo?.message}
            {...register('registrationNo')}
          />
          {registrationNo && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-paper/60 px-3.5 py-2.5">
              <span className="text-[12.5px] font-semibold text-muted">On the plate:</span>
              <PlateBadge registrationNumber={registrationNo.toUpperCase()} />
            </div>
          )}
          <Textarea
            label="Notes (optional)"
            placeholder="Add any notes…"
            error={errors.description?.message}
            {...register('description')}
          />
        </FormSection>

        {isExistingStock && (
          <AcquisitionSection
            register={register}
            errors={errors}
            acquisitionType={acquisitionType}
          />
        )}
      </div>

      {recordArrival.isError && !recordArrival.error.details && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-fail/30 bg-fail/10 px-4 py-3 text-[13.5px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{recordArrival.error.message}</span>
        </div>
      )}

      <div className="flex flex-col-reverse items-center justify-between gap-3 pt-1 sm:flex-row">
        <Link
          to={isExistingStock ? '/staff/vehicles' : '/staff/sell-requests'}
          className="inline-flex min-h-target items-center gap-1.5 text-[14px] font-semibold text-petrol hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>{isExistingStock ? 'Back to cars' : 'Back to sell requests'}</span>
        </Link>
        <Button
          type="submit"
          variant="accent"
          isBusy={recordArrival.isPending}
          className="w-full sm:w-auto sm:min-w-[200px]"
        >
          {recordArrival.isPending ? 'Recording…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
