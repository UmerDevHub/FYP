import { zodResolver } from '@hookform/resolvers/zod';
import { ownCarInspectionSchema } from '@v360/shared/schemas';
import { CircleCheck, ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { FormRow, Notice, PageError, PageLoading } from '../../components/site/parts.jsx';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useBranches } from '../sell/sellHooks.js';
import { useFreeSlots, useRequestInspection } from './appointmentHooks.js';
import { getToday, SlotButtons } from './SlotPicker.jsx';

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1980 + 2 }, (_, place) => THIS_YEAR + 1 - place);

// Where the grey ticks stand around the car, in percent of the picture.
const TICKS = [
  [50, 8],
  [18, 20],
  [82, 20],
  [10, 50],
  [90, 50],
  [22, 84],
  [50, 88],
  [78, 84],
];

const REASONS = ['175 Checkpoints', 'Detailed Report', 'Hassle Free Buying'];

// A solid car seen from the front left
function FilledCar({ className }) {
  return (
    <svg viewBox="0 0 100 72" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M10 26 18 8c2-5 6-8 12-8h38c6 0 10 3 12 8l8 18c8 2 12 7 12 15v13H22v15a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V56c-3-2-4-5-4-9v-6c0-8 3-13 10-15Z"
      />
      <path fill="#fff" d="M19 25 25 11c1-3 3-4 6-4h36c3 0 5 1 6 4l6 14z" />
      <circle cx="16" cy="41" r="6" fill="#fff" />
      <path stroke="#fff" strokeWidth="4" d="M31 38h34M31 45h34" />
    </svg>
  );
}

function ReasonsPanel() {
  return (
    <aside className="border-l border-line pl-8 text-center max-md:hidden">
      <div aria-hidden="true" className="relative mx-auto h-[165px] w-[205px]">
        {TICKS.map(([left, top]) => (
          <CircleCheck
            key={`${left}-${top}`}
            className="absolute size-6 -translate-1/2 text-[#d6d6d6]"
            style={{ left: `${left}%`, top: `${top}%` }}
          />
        ))}
        <FilledCar className="absolute top-[46px] left-[50px] h-[72px] w-[100px] text-petrol" />
        <span className="absolute top-[76px] left-[118px] flex size-[52px] items-center justify-center rounded-full border-2 border-white bg-plate text-white">
          <ClipboardList className="size-7" strokeWidth={1.75} />
        </span>
      </div>
      <p className="mt-2 font-heading text-[15px] leading-[21px] font-bold">
        Let AK Motors Inspection Help You Know Your Car
      </p>
      <ul className="mx-auto mt-4 w-fit space-y-2 text-left text-[16px]">
        {REASONS.map((reason) => (
          <li key={reason} className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="border-y-[5px] border-l-[6px] border-y-transparent border-l-petrol"
            />
            {reason}
          </li>
        ))}
      </ul>
    </aside>
  );
}

// The free times of the chosen day at the chosen branch
function SlotRow({ date, branchId, chosenSlot, onChoose, error }) {
  const slots = useFreeSlots(date, { branchId: branchId || undefined });

  return (
    <div className="grid gap-x-5 gap-y-1.5 sm:grid-cols-[212px_1fr]">
      <p id="slot-label" className="text-[16px] sm:pt-3 sm:text-right">
        Time
        <span aria-hidden="true" className="text-fail">
          {' '}
          *
        </span>
      </p>
      <div role="group" aria-labelledby="slot-label" className="min-w-0">
        {(!date || !branchId) && (
          <p className="text-muted sm:pt-3.5">Choose a branch and a date to see the free times.</p>
        )}
        {date && branchId && slots.isPending && <p className="sm:pt-3.5">Loading the times…</p>}
        {slots.isError && (
          <p role="alert" className="text-fail sm:pt-3.5">
            {slots.error.message}
          </p>
        )}
        {slots.isSuccess && (
          <SlotButtons slots={slots.data} chosenSlot={chosenSlot} onChoose={onChoose} />
        )}
        {error && <p className="mt-1 text-[12.5px] text-fail">{error}</p>}
      </div>
    </div>
  );
}

// UC-12: a customer books the inspection of their own car at a branch.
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
  const clearSlot = () => setValue('slot', '');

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
                    {YEARS.map((year) => (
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
            {requestInspection.isPending ? 'Sending…' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  );
}
