import { zodResolver } from '@hookform/resolvers/zod';
import { carListSchema } from '@v360/shared/schemas';
import { AlertCircle, ChevronDown, Search } from 'lucide-react';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  BODY_FILTER_OPTIONS,
  FUEL_FILTER_OPTIONS,
  TRANSMISSION_FILTER_OPTIONS,
} from '../../lib/carOptions.js';
import { formatPrice } from '../../lib/format.js';
import { useBranches } from '../sell/sellHooks.js';

// Page and sorting are outside the form. Adds client-side range ordering checks.
const filterSchema = carListSchema
  .omit({ page: true, limit: true, sort: true })
  .superRefine((data, ctx) => {
    if (
      data.minPrice !== undefined &&
      data.maxPrice !== undefined &&
      data.minPrice > data.maxPrice
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['minPrice'],
        message: 'Min price must be less than max price',
      });
    }
    if (data.yearFrom !== undefined && data.yearTo !== undefined && data.yearFrom > data.yearTo) {
      ctx.addIssue({
        code: 'custom',
        path: ['yearFrom'],
        message: 'Year from must be before year to',
      });
    }
    if (
      data.minMileage !== undefined &&
      data.maxMileage !== undefined &&
      data.minMileage > data.maxMileage
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['minMileage'],
        message: 'Min km must be less than max km',
      });
    }
    if (
      data.minEngine !== undefined &&
      data.maxEngine !== undefined &&
      data.minEngine > data.maxEngine
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['minEngine'],
        message: 'Min engine must be less than max engine',
      });
    }
  });

const FILTER_NAMES = Object.keys(carListSchema.omit({ page: true, limit: true, sort: true }).shape);

// These are used less often, so they open with a button.
const EXTRA_FILTERS = [
  'variant',
  'bodyType',
  'minEngine',
  'maxEngine',
  'colour',
  'city',
  'branchId',
];

const SLIDER_MAX = 15000000;
const SLIDER_STEP = 250000;

const FUEL_CHIPS = FUEL_FILTER_OPTIONS.filter((opt) => opt.value !== '');
const TRANSMISSION_CHIPS = TRANSMISSION_FILTER_OPTIONS.filter((opt) => opt.value !== '');

function makeStartValues(filters) {
  const values = {};
  for (const name of FILTER_NAMES) {
    values[name] = filters[name] ?? '';
  }
  return values;
}

function makeBranchOptions(branches) {
  const options = [{ value: '', label: 'Any branch' }];
  for (const branch of branches) {
    options.push({ value: branch.id, label: `${branch.name}, ${branch.city}` });
  }
  return options;
}

function makeCityOptions(branches) {
  const options = [{ value: '', label: 'Any city' }];
  for (const city of new Set(branches.map((branch) => branch.city))) {
    options.push({ value: city, label: city });
  }
  return options;
}

function inputStyle(hasError) {
  const border = hasError ? 'border-fail bg-fail/5' : 'border-line bg-white hover:border-petrol/40';
  return `min-h-[38px] w-full rounded-lg border ${border} px-3 text-[13.5px] text-ink transition-colors focus:border-petrol`;
}

function FilterInput({ label, error, inputMode = 'text', placeholder = '', ...props }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-[12.5px] font-semibold text-petrol">
        {label}
      </label>
      <input
        id={id}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={inputStyle(Boolean(error))}
        {...props}
      />
      {error && (
        <p className="flex items-center gap-1 text-[12px] font-semibold text-fail">
          <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function FilterSelect({ label, options, error, ...props }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-[12.5px] font-semibold text-petrol">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          className={`${inputStyle(Boolean(error))} appearance-none pr-8`}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted"
        />
      </div>
      {error && (
        <p className="flex items-center gap-1 text-[12px] font-semibold text-fail">
          <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

// FR-CU-02: every filter of the SRDS.
export default function FilterForm({ filters, onFilter, onClear, totalResults }) {
  const branches = useBranches().data ?? [];
  const isExtraUsed = EXTRA_FILTERS.some((name) => filters[name] !== undefined);
  const [areExtrasOpen, setAreExtrasOpen] = useState(isExtraUsed);
  const sliderId = useId();
  const minPriceId = useId();
  const maxPriceId = useId();
  const keywordId = useId();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(filterSchema), values: makeStartValues(filters) });

  const selectedFuel = watch('fuel');
  const selectedTransmission = watch('transmission');
  const watchedMaxPrice = watch('maxPrice');
  const sliderValue =
    watchedMaxPrice !== '' && !Number.isNaN(Number(watchedMaxPrice))
      ? Math.min(Number(watchedMaxPrice), SLIDER_MAX)
      : SLIDER_MAX;

  const priceRangeError = errors.minPrice?.message || errors.maxPrice?.message;

  function toggleChip(fieldName, value, current) {
    const next = current === value ? '' : value;
    setValue(fieldName, next, { shouldValidate: true, shouldDirty: true });
  }

  function handleSliderChange(event) {
    const val = Number(event.target.value);
    setValue('maxPrice', val >= SLIDER_MAX ? '' : String(val), {
      shouldValidate: true,
      shouldDirty: true,
    });
  }

  const submitLabel =
    typeof totalResults === 'number' ? `Apply filters (${totalResults})` : 'Apply filters';

  return (
    <form onSubmit={handleSubmit(onFilter)} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor={keywordId} className="text-[12.5px] font-semibold text-petrol">
          Search
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted"
          />
          <input
            id={keywordId}
            placeholder="Keyword, variant…"
            className={`${inputStyle(Boolean(errors.keyword))} pl-8`}
            {...register('keyword')}
          />
        </div>
        {errors.keyword && (
          <p className="text-[12px] font-semibold text-fail">{errors.keyword.message}</p>
        )}
      </div>

      <FilterInput
        label="Make"
        placeholder="Any make"
        error={errors.make?.message}
        {...register('make')}
      />
      <FilterInput
        label="Model"
        placeholder="Any model"
        error={errors.model?.message}
        {...register('model')}
      />

      <div>
        <p className="mb-1 text-[12.5px] font-semibold text-petrol">Year</p>
        <div className="grid grid-cols-2 gap-2.5">
          <FilterInput
            label="From"
            inputMode="numeric"
            placeholder="2014"
            error={errors.yearFrom?.message}
            {...register('yearFrom')}
          />
          <FilterInput
            label="To"
            inputMode="numeric"
            placeholder="2026"
            error={errors.yearTo?.message}
            {...register('yearTo')}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={sliderId} className="text-[12.5px] font-semibold text-petrol">
            Price range (PKR)
          </label>
          <span className="text-[12px] font-semibold text-petrol">
            {sliderValue >= SLIDER_MAX ? 'Any' : `Up to ${formatPrice(sliderValue)}`}
          </span>
        </div>

        <input
          id={sliderId}
          type="range"
          min={0}
          max={SLIDER_MAX}
          step={SLIDER_STEP}
          value={sliderValue}
          onChange={handleSliderChange}
          className="mt-1 h-6 w-full cursor-pointer accent-plate"
        />
        <div className="mt-0.5 flex justify-between text-[12px] font-medium text-muted">
          <span>0</span>
          <span>1.5 Cr+</span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor={minPriceId} className="text-[12px] font-semibold text-muted">
              Min price
            </label>
            <input
              id={minPriceId}
              inputMode="numeric"
              placeholder="0"
              aria-invalid={Boolean(errors.minPrice)}
              className={inputStyle(Boolean(errors.minPrice))}
              {...register('minPrice')}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <label htmlFor={maxPriceId} className="text-[12px] font-semibold text-muted">
              Max price
            </label>
            <input
              id={maxPriceId}
              inputMode="numeric"
              placeholder="Any"
              aria-invalid={Boolean(errors.maxPrice || errors.minPrice)}
              className={inputStyle(Boolean(errors.maxPrice || errors.minPrice))}
              {...register('maxPrice')}
            />
          </div>
        </div>
        {priceRangeError && (
          <p
            role="alert"
            className="mt-2 flex items-start gap-1.5 text-[12px] font-semibold text-fail"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            <span>{priceRangeError}</span>
          </p>
        )}
      </div>

      <div>
        <p className="mb-1 text-[12.5px] font-semibold text-petrol">Mileage (km)</p>
        <div className="grid grid-cols-2 gap-2.5">
          <FilterInput
            label="Min km"
            inputMode="numeric"
            placeholder="0"
            error={errors.minMileage?.message}
            {...register('minMileage')}
          />
          <FilterInput
            label="Max km"
            inputMode="numeric"
            placeholder="Any"
            error={errors.maxMileage?.message}
            {...register('maxMileage')}
          />
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[12.5px] font-semibold text-petrol">Fuel</p>
        <input type="hidden" {...register('fuel')} />
        <div role="group" aria-label="Fuel" className="flex flex-wrap gap-1.5">
          {FUEL_CHIPS.map((option) => {
            const active = selectedFuel === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleChip('fuel', option.value, selectedFuel)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'border-petrol bg-petrol text-paper'
                    : 'border-line bg-white text-ink hover:border-petrol/40'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-[12.5px] font-semibold text-petrol">Transmission</p>
        <input type="hidden" {...register('transmission')} />
        <div role="group" aria-label="Transmission" className="grid grid-cols-2 gap-2">
          {TRANSMISSION_CHIPS.map((option) => {
            const active = selectedTransmission === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggleChip('transmission', option.value, selectedTransmission)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-center text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'border-petrol bg-petrol text-paper'
                    : 'border-line bg-white text-ink hover:border-petrol/40'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        aria-expanded={areExtrasOpen}
        onClick={() => setAreExtrasOpen(!areExtrasOpen)}
        className="flex min-h-[38px] cursor-pointer items-center justify-between border-t border-line pt-3 text-[13px] font-bold text-petrol hover:underline"
      >
        <span>{areExtrasOpen ? 'Fewer filters' : 'More filters'}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform ${areExtrasOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <div className={areExtrasOpen ? 'flex flex-col gap-3.5' : 'hidden'}>
        <FilterInput
          label="Variant"
          placeholder="e.g. GLi, Oriel"
          error={errors.variant?.message}
          {...register('variant')}
        />
        <FilterSelect
          key={`body-${BODY_FILTER_OPTIONS.length}`}
          label="Body type"
          options={BODY_FILTER_OPTIONS}
          error={errors.bodyType?.message}
          {...register('bodyType')}
        />
        <div className="grid grid-cols-2 gap-2.5">
          <FilterInput
            label="Engine from (cc)"
            inputMode="numeric"
            placeholder="660"
            error={errors.minEngine?.message}
            {...register('minEngine')}
          />
          <FilterInput
            label="Engine to (cc)"
            inputMode="numeric"
            placeholder="3000"
            error={errors.maxEngine?.message}
            {...register('maxEngine')}
          />
        </div>
        <FilterInput
          label="Colour"
          placeholder="White, Black…"
          error={errors.colour?.message}
          {...register('colour')}
        />
        <FilterSelect
          key={`city-${branches.length}`}
          label="City"
          options={makeCityOptions(branches)}
          error={errors.city?.message}
          {...register('city')}
        />
        <FilterSelect
          key={`branch-${branches.length}`}
          label="Branch"
          options={makeBranchOptions(branches)}
          error={errors.branchId?.message}
          {...register('branchId')}
        />
      </div>

      <div className="flex flex-col gap-2 pt-1">
        <button
          type="submit"
          className="inline-flex min-h-target w-full cursor-pointer items-center justify-center rounded-lg bg-plate px-4 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[filter,scale] hover:brightness-95 active:scale-[0.99]"
        >
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center text-[13px] font-semibold text-petrol hover:underline"
        >
          Clear all
        </button>
      </div>
    </form>
  );
}
