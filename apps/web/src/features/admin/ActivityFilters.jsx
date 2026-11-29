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
      className="mt-4 grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      <Field label="User name" {...register('user')} />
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
      <Button type="submit" variant="secondary">
        Show entries
      </Button>
    </form>
  );
}
