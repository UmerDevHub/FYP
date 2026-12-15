import { zodResolver } from '@hookform/resolvers/zod';
import { ownCarInspectionSchema } from '@v360/shared/schemas';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { FormRow } from '../../components/site/formParts.jsx';
import { Notice, PageError, PageLoading } from '../../components/site/parts.jsx';
import { MODEL_YEARS } from '../../lib/carOptions.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useBranches } from '../sell/sellHooks.js';
import { useRequestInspection } from './appointmentHooks.js';
import { ReasonsPanel, SlotRow } from './BookInspectionParts.jsx';
import { getToday } from './SlotPicker.jsx';

export default function BookInspectionPage() {
  const branches = useBranches();
  const requestInspection = useRequestInspection();
  const [sent, setSent] = useState(null);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    setValue,
    formState: { errors },
  } = useForm({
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

  if (branches.isPending) return <PageLoading />;
  if (branches.isError) return <PageError query={branches} />;

  function sendForm(values) {
    requestInspection.mutate(values, {
      onSuccess: (answer) => {
        setSent(answer.data);
        reset();
        window.scrollTo({ top: 0 });
      },
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  // Another branch or day has other free times, so a chosen time is taken back.
  function clearSlot() {
    setValue('slot', '');
  }

  let buttonText = 'Submit';
  if (requestInspection.isPending) {
    buttonText = 'Sending…';
  }

  return (
    <div className="site-container pt-11 pb-10 max-md:pt-6">
      <title>Schedule a car inspection | AK Motors</title>
      <h1 className="site-title">Schedule AK Motors Car Inspection</h1>

      {sent && (
        <div className="mt-3">
          <Notice tone="pass">
            Your request for the {sent.carMake} {sent.carModel} {sent.carYear} is sent. The branch
            confirms it. Follow it in{' '}
            <Link to="/my-bookings" className="underline">
              My Bookings
            </Link>
            .
          </Notice>
        </div>
      )}

      <form
        onSubmit={handleSubmit(sendForm)}
        noValidate
        className="site-box mt-2 px-[29px] pt-7 pb-11 max-sm:px-4 max-sm:pt-5 max-sm:pb-6"
      >
        <div className="grid grid-cols-[1fr_276px] gap-9 max-md:grid-cols-1 max-md:gap-7">
          <div>
            <p className="max-w-[590px] leading-5 sm:pl-[15px]">
              Whether you want to sell your car or want to check its condition, bring it to one of
              our branches and our experts inspect it. Choose what&rsquo;s best for you today:
            </p>
            <div className="mt-8 space-y-[17px] [&>div]:md:grid-cols-[212px_354px] max-sm:mt-5">
              <FormRow label="Model Year" isRequired error={errors.year?.message}>
                {(field) => (
                  <select {...field} className="site-input" {...register('year')}>
                    <option value="">Year</option>
                    {MODEL_YEARS.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                )}
              </FormRow>
              <FormRow label="Make" isRequired error={errors.make?.message}>
                {(field) => (
                  <input
                    {...field}
                    placeholder="Make, for example Toyota"
                    className="site-input"
                    {...register('make')}
                  />
                )}
              </FormRow>
              <FormRow label="Car Info" isRequired error={errors.model?.message}>
                {(field) => (
                  <input
                    {...field}
                    placeholder="Model, for example Corolla"
                    className="site-input"
                    {...register('model')}
                  />
                )}
              </FormRow>
              <FormRow label="Registration No" isRequired error={errors.registrationNo?.message}>
                {(field) => (
                  <input
                    {...field}
                    placeholder="For example LEA-1234"
                    className="site-input"
                    {...register('registrationNo')}
                  />
                )}
              </FormRow>
              <FormRow
                label="Branch"
                isRequired
                error={errors.branchId?.message}
                hint="AK Motors Inspection is available at these branches"
              >
                {(field) => (
                  <select
                    {...field}
                    className="site-input"
                    {...register('branchId', { onChange: clearSlot })}
                  >
                    <option value="">Select Branch</option>
                    {branches.data.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.city}, {branch.name}
                      </option>
                    ))}
                  </select>
                )}
              </FormRow>
              <FormRow label="Date" isRequired error={errors.date?.message}>
                {(field) => (
                  <input
                    {...field}
                    type="date"
                    min={getToday()}
                    className="site-input"
                    {...register('date', { onChange: clearSlot })}
                  />
                )}
              </FormRow>
              <SlotRow
                date={watch('date')}
                branchId={watch('branchId')}
                chosenSlot={watch('slot')}
                onChoose={(time) => setValue('slot', time, { shouldValidate: true })}
                error={errors.slot?.message}
              />
            </div>
          </div>
          <ReasonsPanel />
        </div>

        {requestInspection.isError && !requestInspection.error.details && (
          <div className="mt-6">
            <Notice>{requestInspection.error.message}</Notice>
          </div>
        )}
        <div className="mt-8 border-t border-line pt-5 sm:pl-[232px]">
          <button
            type="submit"
            disabled={requestInspection.isPending}
            className="site-btn site-btn-dark min-h-[34px] min-w-[100px] rounded-[2px] text-[14px] max-sm:w-full"
          >
            {buttonText}
          </button>
        </div>
      </form>
    </div>
  );
}
