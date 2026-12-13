import { zodResolver } from '@hookform/resolvers/zod';
import { APPOINTMENT_TYPE } from '@v360/shared/constants';
import { walkInAppointmentSchema } from '@v360/shared/schemas';
import { AlertCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Dialog } from '../../components/feedback.jsx';
import { Button, Field, Select } from '../../components/ui.jsx';
import { useStaffVehicles } from '../vehicles/vehicleHooks.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useCreateWalkIn } from './appointmentHooks.js';
import SlotPicker from './SlotPicker.jsx';

const TYPE_OPTIONS = [
  { value: APPOINTMENT_TYPE.TEST_DRIVE, label: 'Test drive of a car of the branch' },
  { value: APPOINTMENT_TYPE.INSPECTION, label: 'Inspection of the own car of the customer' },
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

// UC-18 3c: a customer asks by phone or in person. The appointment is Confirmed at once.
export default function WalkInDialog() {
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

  const carOptions = [{ value: '', label: 'Choose a car' }];
  for (const car of cars.data ?? []) {
    carOptions.push({
      value: car.id,
      label: `${car.year} ${car.make} ${car.model} (${car.registrationNo})`,
    });
  }

  function closeDialog() {
    createWalkIn.reset();
    reset(START_VALUES);
    setIsOpen(false);
  }

  function sendForm(values) {
    createWalkIn.mutate(values, {
      onSuccess: closeDialog,
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  return (
    <>
      <Button variant="accent" onClick={() => setIsOpen(true)} className="min-h-[42px]">
        <Plus aria-hidden="true" className="size-4 shrink-0" />
        <span>New appointment</span>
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
              placeholder="e.g. 0300-1234567"
              error={errors.contactPhone?.message}
              {...register('contactPhone')}
            />
          </div>
          {isTestDrive ? (
            <Select
              label="Car"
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
          <SlotPicker
            form={form}
            vehicleId={isTestDrive ? watch('vehicleId') || undefined : undefined}
            branchId={isTestDrive ? undefined : user.branchId}
          />
          {createWalkIn.isError && !createWalkIn.error.details && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{createWalkIn.error.message}</span>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="accent" isBusy={createWalkIn.isPending}>
              {createWalkIn.isPending ? 'Saving…' : 'Save appointment'}
            </Button>
            <Button variant="secondary" onClick={closeDialog}>
              Go back
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
