import { zodResolver } from '@hookform/resolvers/zod';
import { passwordSchema } from '@v360/shared/schemas';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Spinner } from '../../components/ui.jsx';
import { useResetPassword } from './authHooks.js';
import AuthShell, { AuthField } from './AuthShell.jsx';

// The new password follows the shared rule. Typing it twice is a screen-only check: the server
// gets one password.
const resetFormSchema = z
  .object({ password: passwordSchema, confirmPassword: z.string() })
  .refine((form) => form.password === form.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The two passwords are not the same.',
  });

function AskForNewLink({ message }) {
  return (
    <div className="mt-4 flex flex-col gap-3">
      <div
        role="alert"
        className="flex items-start gap-2 rounded-xl border border-fail/30 bg-fail/10 px-3.5 py-2.5 text-[13px] font-semibold text-fail"
      >
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>{message}</span>
      </div>
      <Link
        to="/forgot-password"
        className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-plate px-5 font-heading text-[14px] font-bold text-ink shadow-2xs transition-[filter,scale] hover:brightness-95"
      >
        Ask for a new link
      </Link>
    </div>
  );
}

// FR-AU-04: opened from the link in the e-mail (/reset-password?token=...).
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { endSession } = useAuth();
  const resetPassword = useResetPassword();
  const [successMessage, setSuccessMessage] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(resetFormSchema) });

  function sendForm(form) {
    resetPassword.mutate(
      { token, password: form.password },
      {
        // The reset ended every login of this account on the server (FR-AU-04): end it here too.
        onSuccess: (answer) => {
          endSession();
          setSuccessMessage(answer.data.message);
        },
      },
    );
  }

  if (successMessage) {
    return (
      <AuthShell backTo="/login" backLabel="Back to log in">
        <title>Password changed | AK Motors</title>
        <div className="py-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-pass/12 text-pass">
            <CheckCircle2 aria-hidden="true" className="size-7" />
          </div>
          <h1 className="mt-4 font-heading text-[24px] font-extrabold text-petrol">
            Your password is changed
          </h1>
          <p className="mt-2 text-[14px] text-muted" role="status">
            {successMessage}
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-plate px-5 font-heading text-[15px] font-bold text-ink shadow-xs transition-[filter,scale] hover:brightness-95"
          >
            Log in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell backTo="/login" backLabel="Back to log in">
      <title>Set a new password | AK Motors</title>

      <h1 className="font-heading text-[26px] leading-tight font-extrabold tracking-tight text-petrol">
        Set a new password
      </h1>

      {!token ? (
        <AskForNewLink message="This link is not complete. Open the link from the e-mail again." />
      ) : (
        <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-5 flex flex-col gap-4">
          <AuthField
            label="New password"
            Icon={Lock}
            showPasswordToggle
            autoComplete="new-password"
            placeholder="New password"
            hint="At least 8 characters, with a letter and a number."
            error={errors.password?.message}
            {...register('password')}
          />
          <AuthField
            label="Confirm new password"
            Icon={Lock}
            showPasswordToggle
            autoComplete="new-password"
            placeholder="Confirm new password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          {resetPassword.isError && <AskForNewLink message={resetPassword.error.message} />}
          <button
            type="submit"
            disabled={resetPassword.isPending}
            aria-busy={resetPassword.isPending}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-plate px-5 font-heading text-[15px] font-bold text-ink shadow-xs transition-[filter,scale] hover:brightness-95 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {resetPassword.isPending && <Spinner />}
            {resetPassword.isPending ? 'Saving password…' : 'Save new password'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
