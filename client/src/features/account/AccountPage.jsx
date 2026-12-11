import { zodResolver } from '@hookform/resolvers/zod';
import { ROLE } from '@v360/shared/constants';
import { changePasswordSchema, updateMeSchema } from '@v360/shared/schemas';
import { AlertCircle, AlertTriangle, CheckCircle2, Lock, Phone, User, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../app/AuthProvider.jsx';
import LoadingText from '../../components/LoadingText.jsx';
import { Spinner } from '../../components/ui.jsx';
import { AuthField } from '../auth/AuthShell.jsx';
import { useChangePassword, useMyDetails, useUpdateMyDetails } from './accountHooks.js';

const ROLE_LABELS = {
  [ROLE.CUSTOMER]: 'Customer',
  [ROLE.SALES_STAFF]: 'Sales staff',
  [ROLE.BRANCH_MANAGER]: 'Branch manager',
  [ROLE.ADMIN]: 'Admin',
};

const STRENGTH_BARS = [1, 2, 3, 4];

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function passwordScore(password = '') {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Za-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (password.length >= 12 || /[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

// FR-AU-05: only the name and phone can change. The e-mail is shown, not edited.
function DetailsForm({ details, onSaved }) {
  const updateDetails = useUpdateMyDetails();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateMeSchema),
    defaultValues: { name: details.name, phone: details.phone ?? '' },
  });

  function sendForm(form) {
    updateDetails.mutate(form, { onSuccess: () => onSaved('Your details are saved.') });
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-1 flex-col gap-4 p-5">
      <div className="flex flex-col gap-1">
        <p className="text-[13px] font-semibold text-petrol">E-mail</p>
        <p className="flex min-h-target items-center gap-2.5 rounded-xl border border-line bg-paper px-3 text-[14px] text-ink">
          <Lock aria-hidden="true" className="size-4 shrink-0 text-muted" />
          <span className="truncate">{details.email}</span>
        </p>
        <p className="text-[12px] text-muted">The e-mail cannot be changed here.</p>
      </div>

      <AuthField
        label="Name"
        Icon={User}
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
      <AuthField
        label="Mobile number"
        Icon={Phone}
        type="tel"
        autoComplete="tel"
        hint="For example 0300-1234567."
        error={errors.phone?.message}
        {...register('phone')}
      />

      {updateDetails.isError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{updateDetails.error.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={updateDetails.isPending}
        aria-busy={updateDetails.isPending}
        className="mt-auto inline-flex min-h-target w-full cursor-pointer items-center justify-center gap-2 self-end rounded-lg px-5 text-[14px] font-semibold transition-[background-color,color,filter,scale] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto bg-plate text-white hover:brightness-95"
      >
        {updateDetails.isPending && <Spinner />}
        {updateDetails.isPending ? 'Saving…' : 'Save details'}
      </button>
    </form>
  );
}

function PasswordForm({ onSaved }) {
  const changePassword = useChangePassword();
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(changePasswordSchema) });

  const newPasswordValue = watch('newPassword') ?? '';
  const score = passwordScore(newPasswordValue);

  function sendForm(form) {
    changePassword.mutate(form, {
      onSuccess: () => {
        reset();
        onSaved('Your password is changed. Other devices are logged out.');
      },
    });
  }

  return (
    <form onSubmit={handleSubmit(sendForm)} noValidate className="flex flex-1 flex-col gap-4 p-5">
      <AuthField
        label="Old password"
        Icon={Lock}
        showPasswordToggle
        autoComplete="current-password"
        placeholder="Enter your current password"
        error={errors.oldPassword?.message}
        {...register('oldPassword')}
      />

      <div>
        <AuthField
          label="New password"
          Icon={Lock}
          showPasswordToggle
          autoComplete="new-password"
          placeholder="Enter new password"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <div aria-hidden="true" className="mt-2 grid grid-cols-4 gap-1.5">
          {STRENGTH_BARS.map((step) => {
            const filled = step <= score;
            const barColor = score >= 3 ? 'bg-pass' : score === 2 ? 'bg-plate' : 'bg-fail';
            return (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-colors ${filled ? barColor : 'bg-line'}`}
              />
            );
          })}
        </div>
        <p className="mt-1 text-[12px] text-muted">
          At least 8 characters, with a letter and a number.
        </p>
      </div>

      {changePassword.isError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{changePassword.error.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={changePassword.isPending}
        aria-busy={changePassword.isPending}
        className="mt-auto inline-flex min-h-target w-full cursor-pointer items-center justify-center gap-2 self-end rounded-xl px-5 text-[14px] font-semibold transition-[background-color,color,filter,scale] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto border border-line bg-white text-petrol shadow-2xs hover:bg-paper"
      >
        {changePassword.isPending && <Spinner />}
        {changePassword.isPending ? 'Changing…' : 'Change password'}
      </button>
    </form>
  );
}

function LoadingSkeleton() {
  return (
    <div>
      <LoadingText>Loading your details.</LoadingText>
      <div className="mt-3 space-y-5">
        <div className="h-14 animate-pulse rounded-2xl bg-petrol-tint motion-reduce:animate-none" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl border border-line bg-white p-5 motion-reduce:animate-none" />
          <div className="h-80 animate-pulse rounded-2xl border border-line bg-white p-5 motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}

// One group of settings in its own card: its name and what it is for, then its form.
function SettingsCard({ title, text, children }) {
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-[15px] font-semibold text-petrol">{title}</h2>
        <p className="mt-0.5 text-[13px] text-muted">{text}</p>
      </div>
      {children}
    </section>
  );
}

export default function AccountPage() {
  const { user } = useAuth();
  const myDetails = useMyDetails();
  const [toastMessage, setToastMessage] = useState(null);

  if (myDetails.isPending) {
    return <LoadingSkeleton />;
  }

  if (myDetails.isError) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-lg rounded-2xl border border-line bg-white px-6 py-12 text-center shadow-2xs"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-paper text-muted">
          <AlertTriangle aria-hidden="true" className="size-6" />
        </div>
        <p className="mt-3 font-heading text-[18px] font-bold text-petrol">
          We could not load your details.
        </p>
        <button
          type="button"
          onClick={() => myDetails.refetch()}
          className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-plate px-5 font-heading text-[14px] font-bold text-white transition-[background-color,color,filter,scale] hover:brightness-95"
        >
          Try again
        </button>
      </div>
    );
  }

  const details = myDetails.data;
  const role = details.role ?? user?.role;
  const roleLabel = ROLE_LABELS[role] ?? 'Customer';
  const detailsText =
    role === ROLE.CUSTOMER || !role
      ? 'Your name and mobile number. We use them when you book a visit or sell a car.'
      : 'Your name appears on the work you record, such as inspections and price changes.';

  return (
    <div className="ui-page mx-auto w-full max-w-5xl">
      <title>My profile | AK Motors</title>

      <div className="flex flex-wrap items-center gap-3.5">
        <div
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#c2410c] text-[16px] font-semibold text-white"
        >
          {getInitials(details.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[22px] leading-tight font-semibold text-petrol">
            {details.name}
          </h1>
          <p className="truncate text-[13.5px] text-muted">{details.email}</p>
        </div>
        <span className="ui-badge rounded-md border border-line bg-white px-2.5 py-1 text-[12.5px] font-medium text-petrol">
          {roleLabel}
        </span>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-pass/30 bg-pass/10 px-4 py-3 text-[14px] font-semibold text-pass"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            aria-label="Close message"
            onClick={() => setToastMessage(null)}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg hover:bg-pass/15"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
        <SettingsCard title="Personal details" text={detailsText}>
          <DetailsForm details={details} onSaved={setToastMessage} />
        </SettingsCard>
        <SettingsCard title="Password" text="Choose a password you do not use anywhere else.">
          <PasswordForm onSaved={setToastMessage} />
        </SettingsCard>
      </div>
    </div>
  );
}
