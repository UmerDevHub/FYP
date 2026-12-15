import { zodResolver } from '@hookform/resolvers/zod';
import { changePasswordSchema, updateMeSchema } from '@v360/shared/schemas';
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Toast } from '../../components/feedback.jsx';
import { TableError, TableSkeleton } from '../../components/staff/DataTable.jsx';
import { FormActions, FormError } from '../../components/staff/FormParts.jsx';
import PageHeader from '../../components/staff/PageHeader.jsx';
import Section from '../../components/staff/Section.jsx';
import { Button, Field } from '../../components/ui.jsx';
import { ROLE_LABELS } from '../admin/roleOptions.js';
import { useChangePassword, useMyDetails, useUpdateMyDetails } from './accountHooks.js';
import { textOf } from '../../lib/format.js';

function DetailsForm({ details, onSaved }) {
  const updateDetails = useUpdateMyDetails();

  let buttonText = 'Save details';
  if (updateDetails.isPending) {
    buttonText = 'Saving…';
  }
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateMeSchema),
    defaultValues: { name: details.name, phone: textOf(details.phone) },
  });

  function sendForm(form) {
    updateDetails.mutate(form, { onSuccess: () => onSaved('Your details are saved.') });
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-(length:--ws-note) text-muted">Email</dt>
          <dd className="break-words">{details.email}</dd>
        </div>
        <div>
          <dt className="text-(length:--ws-note) text-muted">Role</dt>
          <dd>{ROLE_LABELS[details.role]}</dd>
        </div>
      </dl>
      <p className="-mt-2 text-(length:--ws-note) text-muted">
        The email cannot be changed. Only an admin changes your role.
      </p>
      <Field label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Field
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        hint="For example 0300-1234567."
        error={errors.phone?.message}
        {...register('phone')}
      />
      <FormError error={updateDetails.error} />
      <FormActions>
        <Button type="submit" variant="accent" isBusy={updateDetails.isPending}>
          {buttonText}
        </Button>
      </FormActions>
    </form>
  );
}

function PasswordForm({ onSaved }) {
  const changePassword = useChangePassword();
  const [isShown, setIsShown] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: '', newPassword: '' },
  });

  let type = 'password';
  let Icon = EyeIcon;
  let toggleText = 'Show passwords';
  if (isShown) {
    type = 'text';
    Icon = EyeSlashIcon;
    toggleText = 'Hide passwords';
  }

  let buttonText = 'Change password';
  if (changePassword.isPending) {
    buttonText = 'Changing…';
  }

  function sendForm(form) {
    changePassword.mutate(form, {
      onSuccess: () => {
        reset();
        onSaved('Your password is changed. Other devices are logged out.');
      },
    });
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-col gap-4">
      <Field
        label="Old password"
        type={type}
        autoComplete="current-password"
        error={errors.oldPassword?.message}
        {...register('oldPassword')}
      />
      <Field
        label="New password"
        type={type}
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <button type="button" onClick={() => setIsShown(!isShown)} className="ws-button self-start">
        <Icon aria-hidden="true" className="size-4" />
        {toggleText}
      </button>
      <FormError error={changePassword.error} />
      <FormActions>
        <Button type="submit" variant="secondary" isBusy={changePassword.isPending}>
          {buttonText}
        </Button>
      </FormActions>
    </form>
  );
}

export default function AccountPage() {
  const myDetails = useMyDetails();
  const [message, setMessage] = useState(null);

  return (
    <div>
      <title>My profile | AK Motors</title>
      <PageHeader title="My profile" text="Your details and your password" />
      {!myDetails.isSuccess && (
        <div className="ws-card">
          {myDetails.isPending ? (
            <TableSkeleton label="Loading your details." />
          ) : (
            <TableError message={myDetails.error.message} onRetry={myDetails.refetch} />
          )}
        </div>
      )}
      {myDetails.isSuccess && (
        <div className="grid max-w-5xl gap-5 lg:grid-cols-2">
          <Section
            title="Details"
            text="Your name appears on the work you record, such as inspections"
          >
            <DetailsForm details={myDetails.data} onSaved={setMessage} />
          </Section>
          <Section title="Password" text="Choose one that you do not use anywhere else">
            <PasswordForm onSaved={setMessage} />
          </Section>
        </div>
      )}
      {message && <Toast message={message} onClose={() => setMessage(null)} />}
    </div>
  );
}
