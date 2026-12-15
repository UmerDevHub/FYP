import { zodResolver } from '@hookform/resolvers/zod';
import { APPOINTMENT_TYPE } from '@v360/shared/constants';
import { walkInAppointmentSchema } from '@v360/shared/schemas';
import { PlusIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Field, Select } from '../../components/ui.jsx';
import { useStaffVehicles } from '../vehicles/vehicleHooks.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useCreateWalkIn } from './appointmentHooks.js';
import SlotPicker from './SlotPicker.jsx';

const TYPE_OPTIONS = [
  { value: APPOINTMENT_TYPE.TEST_DRIVE, label: 'Test drive of a vehicle of the branch' },
  { value: APPOINTMENT_TYPE.INSPECTION, label: 'Inspection of the customer’s own car' },
];

const START_VALUES = {
  type: APPOINTMENT_TYPE.TEST_DRIVE,
  contactName: '',
  contactPhone: '',
  vehicleId: '',
  make: '',
  model: '',
  year: '',
  registrationNo: '',
  date: '',
  slot: '',
};

// A customer asks by phone or in person. The appointment is Confirmed at once.
export default function WalkInDialog({ onSaved }) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const createWalkIn = useCreateWalkIn();
  const cars = useStaffVehicles('ready_for_sale');
  const form = useForm({
    resolver: zodResolver(walkInAppointmentSchema),
    defaultValues: START_VALUES,
  });
  const { register, handleSubmit, watch, reset, setError, formState } = form;
  const { errors } = formState;
  const type = watch('type');
  const isTestDrive = type === APPOINTMENT_TYPE.TEST_DRIVE;

  const carOptions = [{ value: '', label: 'Choose a vehicle' }];
  let carList = [];
  if (cars.data) {
    carList = cars.data;
  }
  for (const car of carList) {
    carOptions.push({
      value: car.id,
      label: `${car.year} ${car.make} ${car.model} (${car.registrationNo})`,
    });
  }

  // A test drive needs the free times of the vehicle, an inspection those of the branch.
  let slotVehicleId;
  let slotBranchId;
  if (isTestDrive) {
    if (watch('vehicleId')) {
      slotVehicleId = watch('vehicleId');
    }
  } else {
    slotBranchId = user.branchId;
  }

  // A field error is shown under its field; only the other errors go here.
  let formError = null;
  if (createWalkIn.isError && !createWalkIn.error.details) {
    formError = createWalkIn.error;
  }
  let buttonText = 'Save appointment';
  if (createWalkIn.isPending) {
    buttonText = 'Saving…';
  }

  function closeDialog() {
    createWalkIn.reset();
    reset(START_VALUES);
    setIsOpen(false);
  }

  function sendForm(values) {
    createWalkIn.mutate(values, {
      onSuccess: () => {
        closeDialog();
        onSaved();
      },
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  return (
    <>
      <Button variant="accent" onClick={() => setIsOpen(true)}>
        <PlusIcon weight="bold" aria-hidden="true" className="size-4" />
        New appointment
      </Button>
      <Dialog isOpen={isOpen} onClose={closeDialog} title="New appointment">
        <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
          <Select
            label="Kind of appointment"
            options={TYPE_OPTIONS}
            error={errors.type?.message}
            {...register('type')}
          />
          <div className="grid gap-3.5 sm:grid-cols-2">
            <Field
              label="Customer name"
              error={errors.contactName?.message}
              {...register('contactName')}
            />
            <Field
              label="Customer phone"
              type="tel"
              placeholder="0300-1234567"
              error={errors.contactPhone?.message}
              {...register('contactPhone')}
            />
          </div>
          {isTestDrive ? (
            <Select
              label="Vehicle"
              options={carOptions}
              error={errors.vehicleId?.message}
              {...register('vehicleId')}
            />
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field label="Make" error={errors.make?.message} {...register('make')} />
              <Field label="Model" error={errors.model?.message} {...register('model')} />
              <Field
                label="Year"
                inputMode="numeric"
                error={errors.year?.message}
                {...register('year')}
              />
              <Field
                label="Registration number"
                error={errors.registrationNo?.message}
                {...register('registrationNo')}
              />
            </div>
          )}
          <SlotPicker form={form} vehicleId={slotVehicleId} branchId={slotBranchId} />
          <FormError error={formError} />
          <FormActions>
            <Button variant="secondary" onClick={closeDialog}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" isBusy={createWalkIn.isPending}>
              {buttonText}
            </Button>
          </FormActions>
        </form>
      </Dialog>
    </>
  );
}
