import { zodResolver } from '@hookform/resolvers/zod';
import { ownCarInspectionSchema } from '@v360/shared/schemas';
import { AlertCircle, CarFront, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { Button, Field, Select } from '../../components/ui.jsx';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useBranches } from '../sell/sellHooks.js';
import { useRequestInspection } from './appointmentHooks.js';
import SlotPicker from './SlotPicker.jsx';

function Section({ title, children }) {
  return (
    <section className="flex flex-col gap-3.5 border-t border-line p-5 first:border-t-0 sm:p-6">
      <h2 className="font-heading text-[16px] font-bold text-petrol">{title}</h2>
      {children}
    </section>
  );
}

// UC-12: a customer books the inspection of their own car at a branch.
export default function BookInspectionPage() {
  const branches = useBranches();
  const requestInspection = useRequestInspection();
  const [sent, setSent] = useState(null);
  const form = useForm({
    resolver: zodResolver(ownCarInspectionSchema),
    defaultValues: {
      branchId: '',
      make: '',
      model: '',
      year: '',
      registrationNo: '',
      date: '',
      slot: '',
    },
  });
  const { register, handleSubmit, watch, reset, setError, formState } = form;
  const { errors } = formState;

  if (branches.isPending) return <LoadingText>Loading the branches.</LoadingText>;
  if (branches.isError) {
    return <LoadError message="We could not load the branches." onRetry={branches.refetch} />;
  }

  const branchOptions = [{ value: '', label: 'Choose a branch' }];
  for (const branch of branches.data) {
    branchOptions.push({ value: branch.id, label: `${branch.name}, ${branch.city}` });
  }

  function sendForm(values) {
    requestInspection.mutate(values, {
      onSuccess: (answer) => {
        setSent(answer.data);
        reset();
      },
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <title>Book an inspection | AK Motors</title>
      <h1 className="font-heading text-[28px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[34px]">
        Book an inspection
      </h1>
      <p className="mt-1 text-[14px] text-muted">
        Bring your own car to a branch. We inspect it with the same 24-point checklist as our cars
        and you read the report here.
      </p>

      {sent && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-pass/30 bg-pass/10 px-4 py-3 text-[13.5px] font-semibold text-pass"
        >
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>
            Your request for the {sent.carYear} {sent.carMake} {sent.carModel} is sent. The branch
            confirms it. Follow it in{' '}
            <Link to="/my-bookings" className="underline">
              My bookings
            </Link>
            .
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-5 flex flex-col gap-4">
        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-2xs">
          <Section title="Your car">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <Field
                label="Make"
                placeholder="For example Toyota"
                error={errors.make?.message}
                {...register('make')}
              />
              <Field
                label="Model"
                placeholder="For example Corolla"
                error={errors.model?.message}
                {...register('model')}
              />
              <Field
                label="Year"
                inputMode="numeric"
                placeholder="For example 2018"
                error={errors.year?.message}
                {...register('year')}
              />
              <Field
                label="Registration number"
                placeholder="For example LEA-1234"
                error={errors.registrationNo?.message}
                {...register('registrationNo')}
              />
            </div>
          </Section>
          <Section title="Branch and time">
            {/* Branch and date sit side by side; the time slots take the full row under them. */}
            <div className="grid gap-3.5 sm:grid-cols-2 [&_fieldset]:col-span-full">
              <Select
                label="Branch"
                options={branchOptions}
                error={errors.branchId?.message}
                {...register('branchId')}
              />
              <SlotPicker
                form={form}
                branchId={watch('branchId') || undefined}
                className="contents"
              />
            </div>
          </Section>
        </div>
        {requestInspection.isError && !requestInspection.error.details && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{requestInspection.error.message}</span>
          </div>
        )}
        <div className="flex sm:justify-end">
          <Button
            type="submit"
            variant="accent"
            isBusy={requestInspection.isPending}
            className="w-full sm:w-auto sm:min-w-[200px]"
          >
            <CarFront aria-hidden="true" className="size-4 shrink-0" />
            <span>{requestInspection.isPending ? 'Sending…' : 'Request inspection'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
