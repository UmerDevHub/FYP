import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, Field, Select } from '../../components/ui.jsx';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useSaveRow } from './adminHooks.js';

// One form for a user, a branch or a check. fields: [{ name, label, options }]. A field with
// options is a list to choose from, any other field is a text box.
export default function RowForm({
  schema,
  fields,
  startValues,
  listName,
  path,
  rowId,
  saveLabel,
  onSaved,
  onCancel,
}) {
  const saveRow = useSaveRow(listName, path, rowId);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: startValues });

  function sendForm(form) {
    saveRow.mutate(form, {
      onSuccess: onSaved,
      onError: (error) => showServerFieldErrors(error, setError),
    });
  }

  function renderField(field) {
    const shared = { label: field.label, error: errors[field.name]?.message };
    if (field.options) {
      return (
        <Select key={field.name} options={field.options} {...shared} {...register(field.name)} />
      );
    }
    return <Field key={field.name} {...shared} {...register(field.name)} />;
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
      {fields.map(renderField)}
      {saveRow.isError && !saveRow.error.details && (
        <p role="alert" className="font-semibold text-fail">
          {saveRow.error.message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" isBusy={saveRow.isPending}>
          {saveLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          Go back
        </Button>
      </div>
    </form>
  );
}
