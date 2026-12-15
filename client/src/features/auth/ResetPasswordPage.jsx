import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema } from '@v360/shared/schemas';
import { AlertCircle, CheckCircle2, KeyRound, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { z } from 'zod';
import { useAuth } from '../../app/AuthProvider.jsx';
import { Spinner } from '../../components/ui.jsx';
import { useResetPassword } from './authHooks.js';
import AuthShell, { AuthField } from './AuthShell.jsx';

// Typing the password twice is checked on screen only.
const resetFormSchema = resetPasswordSchema
  .extend({ confirmPassword: z.string() })
  .refine((form) => form.password === form.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The two passwords are not the same.',
  });

function AskForNewCode({ message }) {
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
        className="site-btn site-btn-accent min-h-[46px] w-full font-heading font-bold"
      >
        Ask for a new code
      </Link>
    </div>
  );
}

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();

  // The e-mail comes along from the page where the code was asked for.
  let startEmail = '';
  if (searchParams.get('email')) {
    startEmail = searchParams.get('email');
  }
  const { endSession } = useAuth();
  const resetPassword = useResetPassword();
  const [successMessage, setSuccessMessage] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetFormSchema),
    defaultValues: { email: startEmail, code: '', password: '', confirmPassword: '' },
  });

  function sendForm(form) {
    resetPassword.mutate(
      { email: form.email, code: form.code, password: form.password },
      {
        // The reset ended every login on the server: end it here too.
        onSuccess: (answer) => {
          endSession();
          setSuccessMessage(answer.data.message);
        },
      },
    );
  }

  if (successMessage) {
    return (
      <AuthShell backTo="/login" backLabel="Back to sign in">
        <title>Password changed | AK Motors</title>
        <div className="py-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-pass/12 text-pass">
            <CheckCircle2 aria-hidden="true" className="size-7" />
          </div>
          <h1 className="mt-4 site-title">Your password is changed</h1>
          <p className="mt-2 text-[14px] text-muted" role="status">
            {successMessage}
          </p>
          <Link
            to="/login"
            className="mt-6 site-btn site-btn-accent min-h-[46px] w-full font-heading font-bold"
          >
            Sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell backTo="/login" backLabel="Back to sign in">
      <title>Set a new password | AK Motors</title>

      <h1 className="site-title">Set a new password</h1>
      <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
        Enter the 6 digit code from the e-mail, and your new password.
      </p>

      <form onSubmit={handleSubmit(sendForm)} noValidate className="mt-5 flex flex-col gap-4">
        <AuthField
          label="E-mail"
          Icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <AuthField
          label="6 digit code"
          Icon={KeyRound}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          error={errors.code?.message}
          {...register('code')}
        />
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
        {resetPassword.isError && <AskForNewCode message={resetPassword.error.message} />}
        <button
          type="submit"
          disabled={resetPassword.isPending}
          aria-busy={resetPassword.isPending}
          className="site-btn site-btn-accent min-h-[46px] w-full font-heading font-bold"
        >
          {resetPassword.isPending && <Spinner />}
          {resetPassword.isPending ? 'Saving password…' : 'Save new password'}
        </button>
      </form>
    </AuthShell>
  );
}
