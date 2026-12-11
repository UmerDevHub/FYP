import { zodResolver } from '@hookform/resolvers/zod';
import { sellRequestSchema } from '@v360/shared/schemas';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calendar,
  CarFront,
  Check,
  Gauge,
  MapPin,
  Tag,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import LoadError from '../../components/LoadError.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { Spinner } from '../../components/ui.jsx';
import { formatMileage, formatPrice } from '../../lib/format.js';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useBranches, useSendSellRequest } from './sellHooks.js';

const STEPS = [
  {
    number: 1,
    title: 'Your car',
    heading: 'Which car are you selling?',
    help: 'Pick the branch you want to deal with, then tell us about the car.',
    fields: ['branchId', 'make', 'model', 'year'],
  },
  {
    number: 2,
    title: 'Mileage and price',
    heading: 'How far has it gone, and what do you want for it?',
    help: 'The branch uses these to decide whether to see the car.',
    fields: ['mileageKm', 'expectedPrice'],
  },
  {
    number: 3,
    title: 'Check and send',
    heading: 'Check your details',
    help: 'Add anything else we should know, then send your request.',
    fields: ['description'],
  },
];

// The makes people sell most, so they can be chosen with one tap.
const COMMON_MAKES = ['Toyota', 'Suzuki', 'Honda', 'Kia', 'Hyundai'];

const NEXT_STEPS = [
  { title: 'We read your request', text: 'The branch you chose replies in your account.' },
  { title: 'You bring the car', text: 'Only if we accept your request.' },
  { title: 'We inspect and list it', text: 'After the manager approves it.' },
];

const LABEL = 'text-[14px] font-semibold text-petrol';

function fieldBorder(hasError) {
  return hasError
    ? 'border-fail bg-fail/5 focus:border-fail'
    : 'border-line bg-white hover:border-petrol/45 focus:border-petrol';
}

function StepField({ label, Icon, hint, error, ...inputProps }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
          />
        )}
        <input
          id={id}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          className={`min-h-[52px] w-full rounded-lg border ${fieldBorder(Boolean(error))} ${
            Icon ? 'pl-12' : 'px-4'
          } ${error ? 'pr-12' : 'pr-4'} text-[16px] text-ink transition-colors`}
          {...inputProps}
        />
        {error && (
          <AlertCircle
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-fail"
          />
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-[13px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-1 text-[13px] font-semibold text-fail">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function BranchPicker({ branches, error, ...radioProps }) {
  const errorId = useId();

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className={`${LABEL} mb-2`}>Branch</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {branches.map((branch) => (
          <label
            key={branch.id}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-petrol/40 has-checked:border-plate has-checked:bg-plate-tint has-focus-visible:outline-2 has-focus-visible:outline-petrol"
          >
            <input type="radio" value={branch.id} className="peer sr-only" {...radioProps} />
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-petrol-tint text-petrol peer-checked:bg-plate peer-checked:text-white">
              <MapPin aria-hidden="true" className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold text-petrol">
                {branch.city}
              </span>
              <span className="block text-[13px] text-muted">{branch.name}</span>
            </span>
            <Check
              aria-hidden="true"
              className="size-5 shrink-0 text-plate opacity-0 peer-checked:opacity-100"
            />
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-2 flex items-start gap-1 text-[13px] font-semibold text-fail">
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}

// Three bars across the top of the form: done, here, and still to come.
function StepProgress({ activeStep }) {
  return (
    <ol aria-label="Progress" className="grid grid-cols-3 gap-3">
      {STEPS.map((step) => {
        const isReached = activeStep >= step.number;
        return (
          <li key={step.number} aria-current={activeStep === step.number ? 'step' : undefined}>
            <span
              aria-hidden="true"
              className={`block h-1.5 rounded-full transition-colors duration-500 ${
                isReached ? 'bg-plate' : 'bg-line'
              }`}
            />
            <span
              className={`mt-2 block text-[13px] leading-tight ${
                isReached ? 'font-semibold text-petrol' : 'text-muted'
              }`}
            >
              {step.number}. {step.title}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// What the person has filled in so far.
function RequestPreview({ values, branch }) {
  const name = [values.year, values.make, values.model].filter(Boolean).join(' ');
  const price = Number(values.expectedPrice) > 0 ? formatPrice(values.expectedPrice) : null;
  const rows = [
    { label: 'Branch', value: branch ? `${branch.name}, ${branch.city}` : null },
    {
      label: 'Mileage',
      value: Number(values.mileageKm) > 0 ? formatMileage(values.mileageKm) : null,
    },
  ];

  return (
    <section className="rounded-xl bg-petrol p-6 text-white max-lg:hidden">
      <h2 className="text-[13px] font-semibold text-white/65">Your car</h2>
      {name ? (
        <p className="mt-1 text-[22px] leading-tight font-extrabold break-words text-white">
          {name}
        </p>
      ) : (
        <p className="mt-1 text-[15px] text-white/65">It shows here as you fill in the form.</p>
      )}
      <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-[14px]">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-white/65">{row.label}</dt>
            <dd className={`text-right ${row.value ? 'font-semibold' : 'text-white/65'}`}>
              {row.value ?? 'Not given yet'}
            </dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t border-white/10 pt-3">
          <dt className="text-white/65">Your asking price</dt>
          <dd
            className={`text-right tabular-nums ${price ? 'font-heading text-[20px] font-extrabold text-[#ff9a52]' : 'text-white/65'}`}
          >
            {price ?? 'Not given yet'}
          </dd>
        </div>
      </dl>
    </section>
  );
}

// FR-CU-11: branch first, then the car, then the price the customer expects and a description.
export default function SellYourCarPage() {
  const navigate = useNavigate();
  const branches = useBranches();
  const sendSellRequest = useSendSellRequest();
  const [step, setStep] = useState(1);
  const descriptionId = useId();

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getFieldState,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(sellRequestSchema),
    defaultValues: {
      branchId: '',
      make: '',
      model: '',
      year: '',
      mileageKm: '',
      expectedPrice: '',
      description: '',
    },
  });

  // An error disappears as soon as the field is put right.
  useEffect(() => {
    const watching = watch((_, { name }) => {
      if (name && getFieldState(name).error) trigger(name);
    });
    return () => watching.unsubscribe();
  }, [watch, trigger, getFieldState]);

  async function goNext() {
    const current = STEPS.find((item) => item.number === step);
    const valid = await trigger(current.fields);
    if (valid) {
      setStep((prev) => Math.min(3, prev + 1));
    }
  }

  // Pressing Enter before the last step goes on to the next one.
  function onFormSubmit(event) {
    if (step < 3) {
      event.preventDefault();
      goNext();
      return;
    }
    handleSubmit(sendForm)(event);
  }

  function sendForm(form) {
    sendSellRequest.mutate(form, {
      onSuccess: (answer) => {
        const message = `Sell request sent. Your request number is ${answer.data.id}.`;
        navigate('/my-requests', { state: { message } });
      },
      onError: (error) => {
        showServerFieldErrors(error, setError);
        const detailKeys = Object.keys(error.details ?? {});
        if (detailKeys.length > 0) {
          const matchingStep = STEPS.find((item) =>
            item.fields.some((field) => detailKeys.includes(field)),
          );
          if (matchingStep) setStep(matchingStep.number);
        }
      },
    });
  }

  if (branches.isPending) {
    return <LoadingText>Loading the branches.</LoadingText>;
  }
  if (branches.isError) {
    return <LoadError message="We could not load the branches." onRetry={branches.refetch} />;
  }

  const values = watch();
  const selectedBranch = branches.data.find(
    (branch) => String(branch.id) === String(values.branchId),
  );
  const generalError =
    sendSellRequest.isError && !sendSellRequest.error.details
      ? sendSellRequest.error.message
      : null;

  const current = STEPS[step - 1];

  return (
    <div className="mx-auto max-w-6xl">
      <title>Sell your car | AK Motors</title>

      <h1 className="text-[30px] leading-tight font-extrabold tracking-tight text-petrol sm:text-[38px]">
        Sell your car to us
      </h1>
      <p className="mt-2 text-[16px] text-muted">
        It takes about two minutes. There is nothing to pay to send a request.
      </p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <form
          onSubmit={onFormSubmit}
          noValidate
          className="rounded-xl border border-line bg-white p-5 sm:p-8"
        >
          <StepProgress activeStep={step} />

          <h2 className="mt-8 text-[22px] font-bold text-petrol">{current.heading}</h2>
          <p className="mt-1 mb-6 text-[15px] text-muted">{current.help}</p>

          {generalError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-lg border border-fail/30 bg-fail/10 px-4 py-3 text-[14px] font-semibold text-fail"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{generalError}</span>
            </div>
          )}

          {/* Step 1: The car */}
          <div className={step === 1 ? 'space-y-6' : 'hidden'}>
            <BranchPicker
              branches={branches.data}
              error={errors.branchId?.message}
              {...register('branchId')}
            />
            <div>
              <StepField
                label="Make"
                Icon={CarFront}
                placeholder="For example Toyota"
                error={errors.make?.message}
                {...register('make')}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {COMMON_MAKES.map((make) => (
                  <button
                    key={make}
                    type="button"
                    aria-pressed={values.make === make}
                    onClick={() => setValue('make', make, { shouldValidate: true })}
                    className="min-h-9 cursor-pointer rounded-lg border border-line px-3 text-[14px] font-medium text-petrol transition-colors hover:border-petrol/40 aria-pressed:border-plate aria-pressed:bg-plate-tint"
                  >
                    {make}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-[2fr_1fr] sm:gap-4">
              <StepField
                label="Model"
                Icon={Tag}
                placeholder="For example Corolla GLi"
                error={errors.model?.message}
                {...register('model')}
              />
              <StepField
                label="Year"
                Icon={Calendar}
                inputMode="numeric"
                placeholder="2019"
                error={errors.year?.message}
                {...register('year')}
              />
            </div>
          </div>

          {/* Step 2: Mileage and price */}
          <div className={step === 2 ? 'grid gap-6 sm:grid-cols-2 sm:gap-4' : 'hidden'}>
            <StepField
              label="Mileage in km"
              Icon={Gauge}
              inputMode="numeric"
              placeholder="For example 74000"
              error={errors.mileageKm?.message}
              {...register('mileageKm')}
            />
            <StepField
              label="Price you expect, in rupees"
              Icon={Banknote}
              inputMode="numeric"
              placeholder="For example 2500000"
              hint={
                Number(values.expectedPrice) > 0
                  ? formatPrice(values.expectedPrice)
                  : 'Numbers only, without commas.'
              }
              error={errors.expectedPrice?.message}
              {...register('expectedPrice')}
            />
          </div>

          {/* Step 3: Description */}
          <div className={step === 3 ? 'space-y-4' : 'hidden'}>
            <div className="flex flex-col gap-2">
              <label htmlFor={descriptionId} className={LABEL}>
                Description (optional)
              </label>
              <textarea
                id={descriptionId}
                rows={5}
                placeholder="Repairs, accidents, service history…"
                aria-invalid={Boolean(errors.description)}
                className={`w-full rounded-lg border ${fieldBorder(
                  Boolean(errors.description),
                )} p-4 text-[16px] text-ink transition-colors`}
                {...register('description')}
              />
              <p className="text-[13px] text-muted">
                Anything the branch should know: repairs, accidents, service history.
              </p>
              {errors.description && (
                <p className="text-[13px] font-semibold text-fail">{errors.description.message}</p>
              )}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
            {step > 1 ? (
              <button
                type="button"
                disabled={sendSellRequest.isPending}
                onClick={() => setStep(step - 1)}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-line px-5 text-[15px] font-semibold text-petrol hover:bg-paper disabled:opacity-50"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Back
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button
                key="next"
                type="button"
                onClick={goNext}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg bg-plate px-8 text-[15px] font-semibold text-white hover:brightness-95"
              >
                Continue
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            ) : (
              <button
                key="send"
                type="submit"
                disabled={sendSellRequest.isPending}
                aria-busy={sendSellRequest.isPending}
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg bg-plate px-8 text-[15px] font-semibold text-white hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {sendSellRequest.isPending && <Spinner />}
                {sendSellRequest.isPending ? 'Sending…' : 'Send sell request'}
              </button>
            )}
          </div>
        </form>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
          <RequestPreview values={values} branch={selectedBranch} />

          <section className="rounded-xl border border-line bg-white p-6">
            <h2 className="text-[16px] font-bold text-petrol">What happens next</h2>
            <ol className="mt-4">
              {NEXT_STEPS.map((item, index) => (
                <li key={item.title} className="relative flex gap-3 pb-5 last:pb-0">
                  {index < NEXT_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-8 bottom-1 left-[13px] w-px bg-line"
                    />
                  )}
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-plate-tint text-[13px] font-bold text-plate">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-petrol">{item.title}</p>
                    <p className="text-[13px] text-muted">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              to="/my-requests"
              className="mt-4 flex min-h-target items-center gap-2 border-t border-line pt-3 text-[14px] font-semibold text-plate hover:underline"
            >
              See my requests
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
