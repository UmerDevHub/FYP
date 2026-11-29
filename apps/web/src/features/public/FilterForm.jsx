import { zodResolver } from '@hookform/resolvers/zod';
import { carListSchema } from '@v360/shared/schemas';
import { useForm } from 'react-hook-form';
import { Button, Field, Select } from '../../components/ui.jsx';
import { FUEL_FILTER_OPTIONS } from '../../lib/carOptions.js';

// The five filters of S7 (make, model, year, price, fuel). Page and sorting are outside the form.
const filterSchema = carListSchema.omit({ page: true, limit: true, sort: true });

export default function FilterForm({ filters, onFilter, onClear }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      make: filters.make ?? '',
      model: filters.model ?? '',
      yearFrom: filters.yearFrom ?? '',
      yearTo: filters.yearTo ?? '',
      minPrice: filters.minPrice ?? '',
      maxPrice: filters.maxPrice ?? '',
      fuel: filters.fuel ?? '',
    },
  });

  function renderNumberField(name, label) {
    return (
      <Field label={label} inputMode="numeric" error={errors[name]?.message} {...register(name)} />
    );
  }

  return (
    <form onSubmit={handleSubmit(onFilter)} noValidate className="flex flex-col gap-4">
      <Field label="Make" error={errors.make?.message} {...register('make')} />
      <Field label="Model" error={errors.model?.message} {...register('model')} />
      <div className="grid grid-cols-2 gap-3">
        {renderNumberField('yearFrom', 'Year from')}
        {renderNumberField('yearTo', 'Year to')}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {renderNumberField('minPrice', 'Price from')}
        {renderNumberField('maxPrice', 'Price to')}
      </div>
      <Select
        label="Fuel"
        options={FUEL_FILTER_OPTIONS}
        error={errors.fuel?.message}
        {...register('fuel')}
      />
      <Button type="submit">Show cars</Button>
      <Button variant="secondary" onClick={onClear}>
        Clear filters
      </Button>
    </form>
  );
}
