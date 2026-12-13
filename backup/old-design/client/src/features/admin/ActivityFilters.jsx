import { Search, User } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button, Field, Select } from '../../components/ui.jsx';
import { writeFilters } from '../public/carFilters.js';
import { useActivityWords } from './adminHooks.js';
import { toWords } from './toWords.js';

function makeOptions(words, firstLabel) {
  const options = [{ value: '', label: firstLabel }];
  for (const word of words) {
    options.push({ value: word, label: toWords(word) });
  }
  return options;
}

// UC-36: user, action, record type and date. The filters live in the page address.
export default function ActivityFilters({ searchParams, setSearchParams }) {
  const words = useActivityWords().data ?? { actions: [], entityTypes: [] };
  const { register, handleSubmit } = useForm({
    values: {
      user: searchParams.get('user') ?? '',
      action: searchParams.get('action') ?? '',
      entityType: searchParams.get('entityType') ?? '',
      from: searchParams.get('from') ?? '',
      to: searchParams.get('to') ?? '',
    },
  });

  function showEntries(form) {
    setSearchParams(writeFilters(form));
  }

  return (
    <form
      onSubmit={handleSubmit(showEntries)}
      className="mt-5 grid items-end gap-4 rounded-2xl border border-line bg-white p-4 shadow-2xs sm:grid-cols-2 xl:grid-cols-[1.1fr_1fr_1fr_1fr_1fr_auto]"
    >
      <Field label="User name" icon={User} placeholder="Enter name" {...register('user')} />
      <Select
        key={`action-${words.actions.length}`}
        label="Action"
        options={makeOptions(words.actions, 'Every action')}
        {...register('action')}
      />
      <Select
        key={`record-${words.entityTypes.length}`}
        label="Record"
        options={makeOptions(words.entityTypes, 'Every record')}
        {...register('entityType')}
      />
      <Field label="From" type="date" {...register('from')} />
      <Field label="To" type="date" {...register('to')} />
      <div className="flex flex-wrap items-center justify-end gap-3 sm:col-span-2 xl:col-span-1 xl:flex-col xl:items-end xl:gap-1.5">
        <Button type="submit" variant="accent" className="w-full sm:w-auto">
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <span>Show entries</span>
        </Button>
        <button
          type="button"
          onClick={() => setSearchParams({})}
          className="min-h-6 cursor-pointer text-[13px] font-semibold text-petrol hover:underline"
        >
          Clear filters
        </button>
      </div>
    </form>
  );
}
