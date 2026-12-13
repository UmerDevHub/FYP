import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button, Field, Select } from '../../components/ui.jsx';
import { showServerFieldErrors } from '../auth/authHooks.js';
import { useSaveRow } from './adminHooks.js';

// One form for a user, a branch or a check. fields: [{ name, label, options, icon, placeholder,
// type, readOnlyValue }]. A field with options is a list to choose from; readOnlyValue shows a
// locked display field without registering it in the form.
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
  footerNote,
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
    if (field.readOnlyValue !== undefined) {
      return (
        <Field
          key={field.name}
          label={field.label}
          icon={field.icon}
          value={field.readOnlyValue}
          disabled
        />
      );
    }
    const shared = {
      label: field.label,
      icon: field.icon,
      error: errors[field.name]?.message,
    };
    if (field.options) {
      return (
        <Select key={field.name} options={field.options} {...shared} {...register(field.name)} />
      );
    }
    return (
      <Field
        key={field.name}
        type={field.type}
        placeholder={field.placeholder}
        {...shared}
        {...register(field.name)}
      />
    );
  }

  const serverError = saveRow.isError && !saveRow.error.details ? saveRow.error.message : null;
  const firstFieldError = Object.values(errors)[0]?.message ?? null;
  const alertMessage = serverError ?? firstFieldError;

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
      {alertMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{alertMessage}</span>
        </div>
      )}
      {fields.map(renderField)}
      <div className="mt-1 flex flex-wrap gap-3">
        <Button
          type="submit"
          variant="accent"
          isBusy={saveRow.isPending}
          className="flex-1 sm:flex-none"
        >
          {saveRow.isPending ? 'Saving…' : saveLabel}
        </Button>
        <Button variant="secondary" onClick={onCancel} className="flex-1 sm:flex-none">
          Cancel
        </Button>
      </div>
      {footerNote && <p className="text-center text-[12px] text-muted">{footerNote}</p>}
    </form>
  );
}
