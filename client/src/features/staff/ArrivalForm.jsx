import { zodResolver } from '@hookform/resolvers/zod';
import { arrivalSchema, existingStockSchema } from '@v360/shared/schemas';
import {
  CarProfileIcon,
  ClipboardTextIcon,
  FileTextIcon,
  GasPumpIcon,
} from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Field, Select, Textarea } from '../../components/ui.jsx';
import { INSPECTION_POINTS } from '@v360/shared/inspectionChecklist';
import { BODY_OPTIONS, FUEL_OPTIONS, TRANSMISSION_OPTIONS } from '../../lib/carOptions.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useStartInspection } from '../inspections/inspectionHooks.js';
import AcquisitionSection from './AcquisitionSection.jsx';
import FormSection from './FormSection.jsx';
import { useRecordArrival } from './staffHooks.js';

// startValues come from the sell request, or are empty for a walk-in. isExistingStock: the car was
// in the showroom before the system. With "no report" the manager confirms it.
export default function ArrivalForm({ sellRequestId, startValues, isExistingStock = false }) {
  const navigate = useNavigate();
  const recordArrival = useRecordArrival(isExistingStock);
  const startInspection = useStartInspection();

  // Existing stock: with a report, the inspector fills the checklist right after the car is saved.
  const [inspectionChoice, setInspectionChoice] = useState('no');

  let formSchema = arrivalSchema;
  let submitLabel = 'Record arrival';
  if (isExistingStock) {
    formSchema = existingStockSchema;
    submitLabel = 'Record existing stock';
  }

  let back = '/staff/vehicles';
  let fromRequestBadge;
  if (sellRequestId) {
    back = '/staff/sell-requests';
    fromRequestBadge = 'From the request';
  }

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: startValues,
  });
  const acquisitionType = watch('acquisitionType');

  // A field error is shown under its field; only the other errors go here.
  let formError = null;
  if (recordArrival.isError && !recordArrival.error.details) {
    formError = recordArrival.error;
  }
  let buttonText = submitLabel;
  if (isExistingStock && inspectionChoice === 'yes') {
    buttonText = 'Record and start the inspection';
  }
  if (recordArrival.isPending || startInspection.isPending) {
    buttonText = 'Recording…';
  }

  function sendForm(form) {
    recordArrival.mutate(
      { ...form, sellRequestId },
      {
        onSuccess: (answer) => {
          const car = answer.data;
          if (isExistingStock && inspectionChoice === 'yes') {
            startInspection.mutate(
              { vehicleId: car.id },
              {
                onSuccess: (started) => navigate(`/staff/inspections/${started.data.id}`),
                onError: () => navigate(`/staff/vehicles/${car.id}`),
              },
            );
            return;
          }
          if (isExistingStock) {
            navigate(`/staff/vehicles/${car.id}`);
            return;
          }
          const message = `Arrival recorded. The ${car.year} ${car.make} ${car.model} is now received.`;
          navigate(back, { state: { message } });
        },
        onError: (error) => showServerFieldErrors(error, setError),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
      <div className="ws-card">
        <FormSection title="The vehicle" Icon={CarProfileIcon}>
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

        <FormSection title="Engine and fuel" Icon={GasPumpIcon}>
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

        <FormSection title="Papers" Icon={FileTextIcon}>
          <Field
            label="Chassis number"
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
          <Textarea
            label="Notes (optional)"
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

        {isExistingStock && (
          <FormSection title="Inspection report" Icon={ClipboardTextIcon}>
            <Select
              label="Does this car get an inspection report?"
              value={inspectionChoice}
              onChange={(event) => setInspectionChoice(event.target.value)}
              options={[
                { value: 'no', label: 'No report. The manager confirms the car' },
                {
                  value: 'yes',
                  label: `Yes. Fill the ${INSPECTION_POINTS}-point checklist and photos now`,
                },
              ]}
              hint="With a report, the manager approves it and the report shows on the website."
            />
          </FormSection>
        )}
      </div>

      <FormError error={formError} />
      <FormActions>
        <Link to={back} className="ws-button min-h-target!">
          Cancel
        </Link>
        <Button type="submit" variant="accent" isBusy={recordArrival.isPending}>
          {buttonText}
        </Button>
      </FormActions>
    </form>
  );
}
