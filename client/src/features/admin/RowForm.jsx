import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import { Button, Field, Select } from '../../components/ui.jsx';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useSaveRow } from './adminHooks.js';

// One form for a user, a branch or a check. Every field has to be filled in.
// fields: [{ name, label, options, placeholder, type, hint, readOnlyValue }]. A field with options
// is a list to choose from; readOnlyValue shows a value that cannot be changed here.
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

  function renderField({ name, readOnlyValue, options, ...field }) {
    if (readOnlyValue !== undefined) {
      return <Field key={name} {...field} value={readOnlyValue} disabled />;
    }
    const shared = { ...field, error: errors[name]?.message, ...register(name) };
    if (options) return <Select key={name} options={options} {...shared} />;
    return <Field key={name} {...shared} />;
  }

  // An error that belongs to a field is shown under that field.
  const formError = saveRow.isError && !saveRow.error.details ? saveRow.error : null;

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
      {fields.map(renderField)}
      <FormError error={formError} />
      <FormActions>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="accent" isBusy={saveRow.isPending}>
          {saveRow.isPending ? 'Saving…' : saveLabel}
        </Button>
      </FormActions>
    </form>
  );
}
