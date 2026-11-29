import { zodResolver } from '@hookform/resolvers/zod';
import { carListSchema } from '@v360/shared/schemas';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Field, Select } from '../../components/ui.jsx';
import {
  BODY_FILTER_OPTIONS,
  FUEL_FILTER_OPTIONS,
  TRANSMISSION_FILTER_OPTIONS,
} from '../../lib/carOptions.js';
import { useBranches } from '../sell/sellHooks.js';

// Page and sorting are outside the form.
const filterSchema = carListSchema.omit({ page: true, limit: true, sort: true });
const FILTER_NAMES = Object.keys(filterSchema.shape);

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

// FR-CU-02: every filter of the SRDS.
export default function FilterForm({ filters, onFilter, onClear }) {
  const branches = useBranches().data ?? [];
  const isExtraUsed = EXTRA_FILTERS.some((name) => filters[name] !== undefined);
  const [areExtrasOpen, setAreExtrasOpen] = useState(isExtraUsed);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(filterSchema), values: makeStartValues(filters) });

  function renderField(name, label, inputMode = 'text') {
    return (
      <Field
        label={label}
        inputMode={inputMode}
        error={errors[name]?.message}
        {...register(name)}
      />
    );
  }

  function renderRange(firstName, firstLabel, secondName, secondLabel) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {renderField(firstName, firstLabel, 'numeric')}
        {renderField(secondName, secondLabel, 'numeric')}
      </div>
    );
  }

  function renderSelect(name, label, options) {
    return (
      <Select
        key={options.length}
        label={label}
        options={options}
        error={errors[name]?.message}
        {...register(name)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onFilter)} noValidate className="flex flex-col gap-4">
      {renderField('keyword', 'Search')}
      {renderField('make', 'Make')}
      {renderField('model', 'Model')}
      {renderRange('yearFrom', 'Year from', 'yearTo', 'Year to')}
      {renderRange('minPrice', 'Price from', 'maxPrice', 'Price to')}
      {renderRange('minMileage', 'Km from', 'maxMileage', 'Km to')}
      {renderSelect('fuel', 'Fuel', FUEL_FILTER_OPTIONS)}
      {renderSelect('transmission', 'Transmission', TRANSMISSION_FILTER_OPTIONS)}
      <Button
        variant="secondary"
        aria-expanded={areExtrasOpen}
        onClick={() => setAreExtrasOpen(!areExtrasOpen)}
      >
        {areExtrasOpen ? 'Fewer filters' : 'More filters'}
      </Button>
      <div className={areExtrasOpen ? 'flex flex-col gap-4' : 'hidden'}>
        {renderField('variant', 'Variant')}
        {renderSelect('bodyType', 'Body type', BODY_FILTER_OPTIONS)}
        {renderRange('minEngine', 'Engine from (cc)', 'maxEngine', 'Engine to (cc)')}
        {renderField('colour', 'Colour')}
        {renderSelect('city', 'City', makeCityOptions(branches))}
        {renderSelect('branchId', 'Branch', makeBranchOptions(branches))}
      </div>
      <Button type="submit">Show cars</Button>
      <Button variant="secondary" onClick={onClear}>
        Clear filters
      </Button>
    </form>
  );
}
